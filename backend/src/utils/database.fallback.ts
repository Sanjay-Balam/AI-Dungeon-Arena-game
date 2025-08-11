// Fallback in-memory database for development when MongoDB is not available

interface InMemoryDocument {
  _id: string;
  [key: string]: any;
}

interface InMemoryCollection {
  [id: string]: InMemoryDocument;
}

class InMemoryDatabase {
  private static instance: InMemoryDatabase;
  private databases: { [dbName: string]: { [collectionName: string]: InMemoryCollection } } = {};

  static getInstance(): InMemoryDatabase {
    if (!InMemoryDatabase.instance) {
      InMemoryDatabase.instance = new InMemoryDatabase();
    }
    return InMemoryDatabase.instance;
  }

  private getCollection(dbName: string, collectionName: string): InMemoryCollection {
    if (!this.databases[dbName]) {
      this.databases[dbName] = {};
    }
    if (!this.databases[dbName][collectionName]) {
      this.databases[dbName][collectionName] = {};
    }
    return this.databases[dbName][collectionName];
  }

  create(dbName: string, collectionName: string, doc: any): InMemoryDocument {
    const collection = this.getCollection(dbName, collectionName);
    const id = this.generateId();
    const document: InMemoryDocument = {
      _id: id,
      ...doc,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    collection[id] = document;
    return document;
  }

  findById(dbName: string, collectionName: string, id: string): InMemoryDocument | null {
    const collection = this.getCollection(dbName, collectionName);
    return collection[id] || null;
  }

  find(dbName: string, collectionName: string, query: any = {}): InMemoryDocument[] {
    const collection = this.getCollection(dbName, collectionName);
    const documents = Object.values(collection);
    
    // Simple query matching (for basic testing)
    if (Object.keys(query).length === 0) {
      return documents;
    }

    return documents.filter(doc => {
      return Object.keys(query).every(key => {
        if (key.includes('.')) {
          // Handle nested properties like 'profile.username'
          const keys = key.split('.');
          let value = doc;
          for (const k of keys) {
            if (value && typeof value === 'object') {
              value = value[k];
            } else {
              return false;
            }
          }
          return value === query[key];
        } else if (typeof query[key] === 'object' && query[key].$or) {
          // Handle $or queries
          return query[key].$or.some((condition: any) => 
            Object.keys(condition).every(condKey => doc[condKey] === condition[condKey])
          );
        } else {
          return doc[key] === query[key];
        }
      });
    });
  }

  update(dbName: string, collectionName: string, id: string, update: any): InMemoryDocument | null {
    const collection = this.getCollection(dbName, collectionName);
    const doc = collection[id];
    
    if (!doc) return null;

    if (update.$set) {
      Object.keys(update.$set).forEach(key => {
        if (key.includes('.')) {
          // Handle nested updates
          const keys = key.split('.');
          let target = doc;
          for (let i = 0; i < keys.length - 1; i++) {
            if (!target[keys[i]]) target[keys[i]] = {};
            target = target[keys[i]];
          }
          target[keys[keys.length - 1]] = update.$set[key];
        } else {
          doc[key] = update.$set[key];
        }
      });
    } else {
      // Direct update
      Object.assign(doc, update);
    }

    doc.updatedAt = new Date();
    collection[id] = doc;
    return doc;
  }

  delete(dbName: string, collectionName: string, id: string): boolean {
    const collection = this.getCollection(dbName, collectionName);
    if (collection[id]) {
      delete collection[id];
      return true;
    }
    return false;
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  // Debug methods
  getStats() {
    const stats: any = {};
    Object.keys(this.databases).forEach(dbName => {
      stats[dbName] = {};
      Object.keys(this.databases[dbName]).forEach(collectionName => {
        stats[dbName][collectionName] = Object.keys(this.databases[dbName][collectionName]).length;
      });
    });
    return stats;
  }

  clear() {
    this.databases = {};
  }
}

export default InMemoryDatabase;