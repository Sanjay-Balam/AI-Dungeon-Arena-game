import mongoose from "mongoose";
import { getDbConnection, getModel } from "../utils/database";
import { NotFoundError, ValidationError } from "../types/common";

// Custom Error Classes
class GameNotFoundError extends Error implements NotFoundError {
  status: number;
  constructor(message: string) {
    super(message);
    this.name = "GameNotFoundError";
    this.status = 404;
  }
}

class GameValidationError extends Error implements ValidationError {
  status: number;
  details: any;
  constructor(message: string, details?: any) {
    super(message);
    this.name = "GameValidationError";
    this.status = 400;
    this.details = details;
  }
}

function convertStringsToObjectIdsAndDates(obj: any, schema: mongoose.Schema<any>) {
  if (!obj || typeof obj !== "object") return obj;

  for (const key of Object.keys(obj)) {
    const schemaType = schema.path(key);

    // Handle _id field specially
    if (key === "_id") {
      if (typeof obj[key] === "string" && mongoose.Types.ObjectId.isValid(obj[key])) {
        obj[key] = new mongoose.Types.ObjectId(obj[key]);
      }
      if (Array.isArray(obj[key])) {
        obj[key] = obj[key].map((v: any) =>
          typeof v === "string" && mongoose.Types.ObjectId.isValid(v)
            ? new mongoose.Types.ObjectId(v)
            : v
        );
      }
      // Handle query operators
      if (obj[key] && typeof obj[key] === "object") {
        for (const op of ["$in", "$all", "$nin", "$or", "$and"]) {
          if (obj[key][op] && Array.isArray(obj[key][op])) {
            obj[key][op] = obj[key][op].map((v: any) =>
              typeof v === "string" && mongoose.Types.ObjectId.isValid(v)
                ? new mongoose.Types.ObjectId(v)
                : v
            );
          }
        }
      }
    }
    // Handle ObjectId fields
    else if (schemaType && (schemaType.instance === "ObjectID" || schemaType.instance === "ObjectId")) {
      if (typeof obj[key] === "string" && mongoose.Types.ObjectId.isValid(obj[key])) {
        obj[key] = new mongoose.Types.ObjectId(obj[key]);
      }
      if (Array.isArray(obj[key])) {
        obj[key] = obj[key].map((v: any) =>
          typeof v === "string" && mongoose.Types.ObjectId.isValid(v)
            ? new mongoose.Types.ObjectId(v)
            : v
        );
      }
    }
    // Handle arrays of ObjectIds
    else if (schemaType && schemaType.instance === "Array" && 
             // @ts-ignore
             schemaType.caster && 
             // @ts-ignore
             (schemaType.caster.instance === "ObjectID" || schemaType.caster.instance === "ObjectId")) {
      if (obj[key] && typeof obj[key] === "object") {
        for (const op of ["$in", "$all", "$nin", "$or", "$and"]) {
          if (obj[key][op] && Array.isArray(obj[key][op])) {
            obj[key][op] = obj[key][op].map((v: any) =>
              typeof v === "string" && mongoose.Types.ObjectId.isValid(v)
                ? new mongoose.Types.ObjectId(v)
                : v
            );
          }
        }
      }
    }
    // Handle Date fields
    else if (schemaType && schemaType.instance === "Date") {
      if (typeof obj[key] === "string") {
        obj[key] = new Date(obj[key]);
      }
      if (typeof obj[key] === "object" && obj[key] !== null) {
        for (const op of ["$gte", "$lte", "$gt", "$lt", "$eq", "$ne"]) {
          if (obj[key][op] && typeof obj[key][op] === "string") {
            obj[key][op] = new Date(obj[key][op]);
          }
        }
      }
    }
    // Recursively handle nested objects
    else if (typeof obj[key] === "object" && obj[key] !== null) {
      obj[key] = convertStringsToObjectIdsAndDates(obj[key], schema);
    }
  }
  return obj;
}

const gameSearchService = {
  createResource: async (database: string, tableName: string, body: any, schema: mongoose.Schema) => {
    try {
      const conn = await getDbConnection(database);
      const Model = getModel(conn, tableName, schema);
      
      const convertedBody = convertStringsToObjectIdsAndDates(body, Model.schema);
      
      const doc = new Model(convertedBody);
      const result = await doc.save();
      return { success: true, data: result };
    } catch (error: any) {
      if (error.name === "ValidationError") {
        return {
          success: false,
          error: "Validation failed",
          details: error.errors || error.message
        };
      }
      if (error instanceof GameNotFoundError) {
        return { success: false, error: error.message, status: error.status };
      }
      return { success: false, error: error.message || "Failed to create resource" };
    }
  },

  searchResource: async (
    database: string,
    tableName: string,
    schema: mongoose.Schema,
    queryBody: any = {},
    options?: { page?: number; pageSize?: number }
  ) => {
    try {
      const conn = await getDbConnection(database);
      const Model = getModel(conn, tableName, schema);

      const {
        filter = {},
        sort = { _id: -1 },
        project,
        lookups,
        unwind,
        addFields,
        customStages,
        ...rest
      } = queryBody;

      const convertedFilter = convertStringsToObjectIdsAndDates({ ...filter }, Model.schema);

      const page = options?.page || rest.page || 1;
      const pageSize = options?.pageSize || rest.pageSize || 20;
      const skip = (page - 1) * pageSize;

      const pipeline: any[] = [];

      // $match
      if (convertedFilter && Object.keys(convertedFilter).length > 0) {
        pipeline.push({ $match: convertedFilter });
      }

      // $addFields
      if (addFields) {
        pipeline.push({ $addFields: addFields });
      }

      // $lookup
      if (Array.isArray(lookups)) {
        for (const lookup of lookups) {
          pipeline.push({ $lookup: lookup });
        }
      }

      // $unwind
      if (unwind) {
        if (Array.isArray(unwind)) {
          unwind.forEach(u => pipeline.push({ $unwind: u }));
        } else {
          pipeline.push({ $unwind: unwind });
        }
      }

      // $sort
      if (sort) {
        pipeline.push({ $sort: sort });
      }

      // $project
      if (project) {
        pipeline.push({ $project: project });
      }

      // Custom stages
      if (Array.isArray(customStages)) {
        pipeline.push(...customStages);
      }

      // $facet for pagination
      pipeline.push({
        $facet: {
          data: [
            { $skip: skip },
            { $limit: pageSize }
          ],
          total: [
            { $count: "count" }
          ]
        }
      });

      const [result] = await Model.aggregate(pipeline);
      const data = result.data;
      const total = result.total.length > 0 ? result.total[0].count : 0;
      const totalPages = Math.ceil(total / pageSize);

      return {
        success: true,
        data,
        pagination: {
          page,
          pageSize,
          total,
          totalPages
        }
      };
    } catch (error: any) {
      if (error instanceof GameNotFoundError) {
        return { success: false, error: error.message, status: error.status };
      }
      return { success: false, error: error.message || "Failed to search resource" };
    }
  },

  getResource: async (database: string, tableName: string, schema: mongoose.Schema, params: any) => {
    try {
      const conn = await getDbConnection(database);
      const Model = getModel(conn, tableName, schema);
      const result = await Model.findById(params.id).lean();
      if (!result) throw new GameNotFoundError(`Resource not found with id: ${params.id}`);
      return { success: true, data: result };
    } catch (error: any) {
      if (error instanceof GameNotFoundError) {
        return { success: false, error: error.message, status: error.status };
      }
      return { success: false, error: error.message || "Failed to get resource" };
    }
  },

  updateResource: async (database: string, tableName: string, schema: mongoose.Schema, params: any, body: any) => {
    try {
      const conn = await getDbConnection(database);
      const Model = getModel(conn, tableName, schema);
      
      const hasOperators = body && typeof body === 'object' && 
        Object.keys(body).some(key => key.startsWith('$'));
      
      let updateOperation;
      if (hasOperators) {
        updateOperation = body;
      } else {
        updateOperation = { $set: body };
      }
      
      const result = await Model.findByIdAndUpdate(params?.id, updateOperation, { 
        new: true, 
        runValidators: true 
      });
      
      if (!result) throw new GameNotFoundError(`Resource not found with id: ${params.id}`);
      return { success: true, data: result };
    } catch (error: any) {
      if (error.name === "ValidationError") {
        return {
          success: false,
          error: "Validation failed",
          details: error.errors || error.message
        };
      }
      if (error instanceof GameNotFoundError) {
        return { success: false, error: error.message, status: error.status };
      }
      return { success: false, error: error.message || "Failed to update resource" };
    }
  },

  deleteResource: async (database: string, tableName: string, schema: mongoose.Schema, params: any) => {
    try {
      const conn = await getDbConnection(database);
      const Model = getModel(conn, tableName, schema);
      const result = await Model.findByIdAndDelete(params.id);
      if (!result) throw new GameNotFoundError(`Resource not found with id: ${params.id}`);
      return { success: true, data: result };
    } catch (error: any) {
      if (error instanceof GameNotFoundError) {
        return { success: false, error: error.message, status: error.status };
      }
      return { success: false, error: error.message || "Failed to delete resource" };
    }
  },

  directAggregation: async (database: string, tableName: string, schema: mongoose.Schema, pipelineBody: any[]) => {
    try {
      const conn = await getDbConnection(database);
      const Model = getModel(conn, tableName, schema);
      
      const processedPipeline = pipelineBody.map(stage => {
        const processedStage: any = {};
        for (const [key, value] of Object.entries(stage)) {
          processedStage[key] = convertStringsToObjectIdsAndDates(value, Model.schema);
        }
        return processedStage;
      });
      
      const result = await Model.aggregate(processedPipeline);
      
      return {
        success: true,
        data: result
      };
    } catch (error: any) {
      if (error instanceof GameNotFoundError) {
        return { success: false, error: error.message, status: error.status };
      }
      return { 
        success: false, 
        error: error.message || "Failed to execute direct aggregation",
        stack: error.stack
      };
    }
  }
};

export default gameSearchService;