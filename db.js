 // db.js
const { MongoClient } = require('mongodb');
require('dotenv').config(); // Load environment variables from .env file

// Use the MongoDB URI from your .env file
const url = process.env.MONGODB_URI; 
const dbName = 'opp4you_db'; // Explicitly define your database name

let dbInstance; // To store the connected database instance

async function connectToDatabase() {
  if (dbInstance) {
    // Return existing connection if already established
    return dbInstance;
  }

  if (!url) {
    console.error('Error: MONGODB_URI is not defined in your .env file.');
    // In a real application, you might want to throw an error or exit process here
    throw new Error('MongoDB URI not configured.');
  }

  try {
    const client = new MongoClient(url);
    await client.connect();
    console.log('Connected to MongoDB successfully!');
    dbInstance = client.db(dbName);
    return dbInstance;
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    // Re-throw the error so calling functions (e.g., in server.js) can handle it
    throw error;
  }
}

module.exports = connectToDatabase;