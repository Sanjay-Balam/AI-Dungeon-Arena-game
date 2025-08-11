import { Elysia } from "elysia";
import gameSearchService from "../services/search.service";
import { getSchemaByTableName, isValidTableName } from "../models";
import { ElysiaContext } from "../types/common";

export const mongodbRoutes = (app: Elysia) => {
  // Create resource
  app.post("/mongodb/:database/createResource/:tableName", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const schema = getSchemaByTableName(params.tableName);
    if (!schema) {
      return { success: false, error: `Invalid table name: ${params.tableName}` };
    }

    try {
      const result = await gameSearchService.createResource(
        params.database, 
        params.tableName, 
        body, 
        schema
      );
      return result;
    } catch (error) {
      console.error("Error creating resource:", error);
      return { success: false, error: "Failed to create resource" };
    }
  });

  // Search resources
  app.post("/mongodb/:database/searchResources/:tableName", async ({ body, store, params, query }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const schema = getSchemaByTableName(params.tableName);
    if (!schema) {
      return { success: false, error: `Invalid table name: ${params.tableName}` };
    }

    try {
      // Extract pagination from query or body
      const { page, pageSize, ...filter } = body;

      const result = await gameSearchService.searchResource(
        params.database,
        params.tableName,
        schema,
        filter,
        {
          page: page ? Number(page) : 1,
          pageSize: pageSize ? Number(pageSize) : 20
        }
      );
      return result;
    } catch (error) {
      console.error("Error searching resources:", error);
      return { success: false, error: "Failed to search resources" };
    }
  });

  // Get resource by ID
  app.get("/mongodb/:database/getResource/:tableName/:id", async ({ store, params }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const schema = getSchemaByTableName(params.tableName);
    if (!schema) {
      return { success: false, error: `Invalid table name: ${params.tableName}` };
    }

    try {
      const result = await gameSearchService.getResource(
        params.database, 
        params.tableName, 
        schema, 
        params
      );
      return result;
    } catch (error) {
      console.error("Error getting resource:", error);
      return { success: false, error: "Failed to get resource" };
    }
  });

  // Update resource
  app.patch("/mongodb/:database/updateResource/:tableName/:id", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const schema = getSchemaByTableName(params.tableName);
    if (!schema) {
      return { success: false, error: `Invalid table name: ${params.tableName}` };
    }

    try {
      const result = await gameSearchService.updateResource(
        params.database, 
        params.tableName, 
        schema, 
        params, 
        body
      );
      return result;
    } catch (error) {
      console.error("Error updating resource:", error);
      return { success: false, error: "Failed to update resource" };
    }
  });

  // Delete resource
  app.delete("/mongodb/:database/deleteResource/:tableName/:id", async ({ store, params }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const schema = getSchemaByTableName(params.tableName);
    if (!schema) {
      return { success: false, error: `Invalid table name: ${params.tableName}` };
    }

    try {
      const result = await gameSearchService.deleteResource(
        params.database, 
        params.tableName, 
        schema, 
        params
      );
      return result;
    } catch (error) {
      console.error("Error deleting resource:", error);
      return { success: false, error: "Failed to delete resource" };
    }
  });

  // Direct aggregation pipeline
  app.post("/mongodb/:database/directAggregation/:tableName", async ({ body, store, params }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const schema = getSchemaByTableName(params.tableName);
    if (!schema) {
      return { success: false, error: `Invalid table name: ${params.tableName}` };
    }

    try {
      if (!Array.isArray(body)) {
        return { success: false, error: "Pipeline must be an array of stages" };
      }

      const result = await gameSearchService.directAggregation(
        params.database,
        params.tableName,
        schema,
        body
      );

      return result;
    } catch (error) {
      console.error("Error executing aggregation:", error);
      return { success: false, error: "Failed to execute aggregation pipeline" };
    }
  });

  // Get available collections/tables
  app.get("/mongodb/collections", async ({ store }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    try {
      const collections = Object.keys(getSchemaByTableName('')?.obj || {});
      return {
        success: true,
        data: {
          availableCollections: collections,
          totalCollections: collections.length
        }
      };
    } catch (error) {
      console.error("Error getting collections:", error);
      return { success: false, error: "Failed to get collections" };
    }
  });

  // Validate collection name
  app.get("/mongodb/validateCollection/:tableName", async ({ store, params }: ElysiaContext) => {
    if (!store.success) {
      return { success: false, error: "Unauthorized" };
    }

    const isValid = isValidTableName(params.tableName);
    return {
      success: true,
      data: {
        tableName: params.tableName,
        isValid,
        message: isValid ? "Valid collection name" : "Invalid collection name"
      }
    };
  });

  return app;
};