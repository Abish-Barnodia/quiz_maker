class MockCollection {
  constructor(name) {
    this.name = name;
    this.data = {};
  }

  async insertOne(doc) {
    this.data[doc._id] = doc;
    console.log(`[MockDB] Inserted into ${this.name}: ${doc._id}`);
    return doc;
  }

  async updateOne(query, update) {
    const _id = query._id;
    if (this.data[_id]) {
      if (update.$set) {
        this.data[_id] = { ...this.data[_id], ...update.$set };
      }
    }
    return true;
  }

  async replaceOne(query, replacement, options = {}) {
    const _id = query.file_id || query._id;
    this.data[_id] = replacement;
    return true;
  }

  async findOne(query) {
    const _id = query._id || query.file_id;
    return this.data[_id] || null;
  }

  find(query = {}, projection = null) {
    const dataList = Object.values(this.data);
    return {
      sort: () => ({
        limit: () => dataList
      }),
      limit: () => dataList,
      toArray: async () => dataList
    };
  }
}

class MockDatabase {
  constructor() {
    this.pdfs = new MockCollection("pdfs");
    this.extracted = new MockCollection("extracted");
    this.quizzes = new MockCollection("quizzes");
    this.attempts = new MockCollection("attempts");
  }
}

let dbInstance = null;

async function connectDb() {
  dbInstance = new MockDatabase();
  console.log(`[DB] Connected to Mock In-Memory Database (Node Version)`);
}

async function disconnectDb() {
  dbInstance = null;
  console.log("[DB] Disconnected from Mock Database");
}

function getDb() {
  return dbInstance;
}

module.exports = {
  connectDb,
  disconnectDb,
  getDb
};
