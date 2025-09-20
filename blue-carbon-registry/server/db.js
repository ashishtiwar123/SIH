// db.js
const { MongoClient } = require("mongodb");
require("dotenv").config();

// Ensure DATABASE_URL is set
const { DATABASE_URL, DB_NAME } = process.env;
if (!DATABASE_URL) {
  throw new Error(
    "❌ DATABASE_URL must be set in your .env file."
  );
}

const client = new MongoClient(DATABASE_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

let db = null;

/**
 * Connect to MongoDB once and reuse the connection
 */
async function connectToDatabase() {
  if (db) return db; // reuse existing connection

  try {
    await client.connect();

    db = client.db(DB_NAME || "carbon_credit_platform");
    console.log(`✅ Connected to MongoDB: ${db.databaseName}`);
    return db;
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB:", error);
    throw error;
  }
}

/**
 * Get the already connected database
 */
function getDatabase() {
  if (!db) {
    throw new Error(
      "❌ Database not connected. Call connectToDatabase() first."
    );
  }
  return db;
}

module.exports = {
  connectToDatabase,
  getDatabase,
  client,
};
