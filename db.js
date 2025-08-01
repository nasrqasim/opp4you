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
            console.log('Using existing MongoDB connection.'); // Added for clarity
            return dbInstance;
        }

        if (!url) {
            console.error('Error: MONGODB_URI is not defined in your .env file.');
            throw new Error('MongoDB URI not configured.');
        }

        // Log the URI being used to confirm it's loaded correctly
        console.log(`Attempting to connect to MongoDB with URI: ${url}`);

        try {
            const client = new MongoClient(url);
            await client.connect();
            console.log('Connected to MongoDB successfully!');
            dbInstance = client.db(dbName);
            return dbInstance;
        } catch (error) {
            // Log the specific error from MongoDB connection attempt
            console.error('CRITICAL ERROR: Failed to connect to MongoDB. Details:', error);
            console.error('Please ensure your MongoDB server is running and accessible at the specified URI.');
            throw error; // Re-throw the error so calling functions can handle it
        }
    }

    module.exports = connectToDatabase;
    