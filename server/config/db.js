const mongoose = require('mongoose');

/**
 * Connects the Express application to MongoDB Atlas using Mongoose.
 * The connection string is read from the MONGODB_URI environment variable
 * so that database credentials are never hardcoded in the source code.
 */
const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is not defined in the environment variables.');
        }

        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host} (Database: ${conn.connection.name})`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        // Exit the process with failure if the database cannot be connected
        process.exit(1);
    }
};

module.exports = connectDB;
