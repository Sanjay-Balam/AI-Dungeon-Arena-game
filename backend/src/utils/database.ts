import mongoose from "mongoose";
import InMemoryDatabase from "./database.fallback";

// Cache for database connections
const dbConnections: { [dbName: string]: mongoose.Connection } = {};
let usingFallback = false;

// Helper to get or create a connection for a database
export async function getDbConnection(dbName: string): Promise<mongoose.Connection> {
  if (dbConnections[dbName]) return dbConnections[dbName];
  
  const uri = process.env.MONGODB_URL || "mongodb://localhost:27017/ai-dungeon-arena";
  
  try {
    // Connect to the main server, then useDb for the specific database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000, // 5 second timeout
        connectTimeoutMS: 5000
      });
      console.log(`✅ Connected to MongoDB at ${uri}`);
    }
    
    const conn = mongoose.connection.useDb(dbName, { useCache: true });
    dbConnections[dbName] = conn;
    
    console.log(`Created connection to database: ${dbName}`);
    return conn;
  } catch (error) {
    console.warn(`⚠️  MongoDB connection failed, using in-memory fallback:`, error.message);
    usingFallback = true;
    
    // Return a mock connection that will use the fallback
    const mockConn = {
      models: {},
      model: (name: string, schema: mongoose.Schema) => mockConn.models[name] || (mockConn.models[name] = createMockModel(name, schema, dbName)),
      useDb: () => mockConn,
      readyState: 1
    } as any;
    
    dbConnections[dbName] = mockConn;
    return mockConn;
  }
}

// Helper to get a model for a specific connection
export function getModel(conn: mongoose.Connection, tableName: string, schema: mongoose.Schema) {
  // Register model on this connection if not already exists
  return conn.models[tableName] || conn.model(tableName, schema, tableName);
}

// Create mock model for fallback database
function createMockModel(name: string, schema: mongoose.Schema, dbName: string) {
  const db = InMemoryDatabase.getInstance();
  
  return {
    create: (doc: any) => Promise.resolve(db.create(dbName, name, doc)),
    findById: (id: string) => Promise.resolve(db.findById(dbName, name, id)),
    find: (query: any = {}) => ({
      lean: () => Promise.resolve(db.find(dbName, name, query)),
      sort: () => ({ lean: () => Promise.resolve(db.find(dbName, name, query)) }),
      limit: () => ({ lean: () => Promise.resolve(db.find(dbName, name, query)) })
    }),
    findOne: (query: any) => Promise.resolve(db.find(dbName, name, query)[0] || null),
    findByIdAndUpdate: (id: string, update: any, options: any = {}) => {
      const result = db.update(dbName, name, id, update);
      return Promise.resolve(result);
    },
    findByIdAndDelete: (id: string) => {
      const doc = db.findById(dbName, name, id);
      if (doc) {
        db.delete(dbName, name, id);
        return Promise.resolve(doc);
      }
      return Promise.resolve(null);
    },
    aggregate: (pipeline: any[]) => Promise.resolve([]), // Simplified aggregation
    schema: schema,
    save: function(this: any) { return Promise.resolve(this); }
  };
}

// Initialize default database connection
export async function initializeDatabase() {
  try {
    const defaultDb = process.env.DEFAULT_DB_NAME || "ai-dungeon-arena";
    await getDbConnection(defaultDb);
    
    if (usingFallback) {
      console.log("⚠️  Database initialization completed using in-memory fallback");
      console.log("   To use MongoDB, ensure it's running and accessible");
    } else {
      console.log("✅ Database initialization completed");
    }
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

// Check database status
export function getDatabaseStatus() {
  return {
    usingFallback,
    mongooseState: mongoose.connection.readyState,
    connectionState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    fallbackStats: usingFallback ? InMemoryDatabase.getInstance().getStats() : null
  };
}

// Graceful shutdown
export async function closeDatabase() {
  try {
    if (!usingFallback) {
      await mongoose.connection.close();
      console.log("Database connections closed");
    } else {
      InMemoryDatabase.getInstance().clear();
      console.log("In-memory database cleared");
    }
  } catch (error) {
    console.error("Error closing database connections:", error);
  }
}