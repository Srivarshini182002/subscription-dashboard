const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Plan = require('./models/Plan'); // Import Plan model

const checkDB = async () => {
    try {
        console.log("Connecting to MongoDB...");
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`Connected to host: ${conn.connection.host}`);

        // Use the native MongoDB driver to list databases
        const admin = new mongoose.mongo.Admin(mongoose.connection.db);
        const result = await admin.listDatabases();

        // Extract database name from URI
        const dbPath = new URL(process.env.MONGO_URI).pathname;
        const dbName = dbPath.replace(/^\//, '');

        const exists = result.databases.some(db => db.name === dbName);

        if (exists) {
            console.log(`\n✅ Database '${dbName}' exists!`);

            // List collections in the database
            const collections = await mongoose.connection.db.listCollections().toArray();
            const collectionNames = collections.map(c => c.name);
            console.log("Collections found: " + collectionNames.join(', '));

            if (collectionNames.includes('plans')) {
                const count = await Plan.countDocuments();
                console.log(`Plans collection has ${count} documents.`);
            } else {
                console.log("Plans collection NOT found yet.");
            }

        } else {
            console.log(`\n❌ Database '${dbName}' does not exist yet.`);
        }

        process.exit(0);
    } catch (error) {
        console.error("Error checking database:", error.message);
        process.exit(1);
    }
};

checkDB();
