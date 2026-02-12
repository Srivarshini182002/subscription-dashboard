const mongoose = require('mongoose');

const checkCloudDB = async () => {
    const uri = "mongodb+srv://admin:Varshini%402002@cluster0.ivfzc8m.mongodb.net/subscriptionDB?retryWrites=true&w=majority";
    try {
        console.log("Connecting to Cloud MongoDB...");
        const conn = await mongoose.connect(uri);
        console.log(`Payload: Connected to ${conn.connection.host}`);

        // Use the native MongoDB driver to list databases
        const admin = new mongoose.mongo.Admin(mongoose.connection.db);
        const result = await admin.listDatabases();

        console.log("Cloud Databases:");
        result.databases.forEach(db => {
            console.log(` - ${db.name}`);
        });

        const dbName = 'subscriptionDB'; // from the URI
        const exists = result.databases.some(db => db.name === dbName);

        if (exists) {
            console.log(`\n✅ Cloud Database '${dbName}' exists!`);
        } else {
            console.log(`\n❌ Cloud Database '${dbName}' does not exist yet.`);
        }

        process.exit(0);
    } catch (error) {
        console.error("Error checking cloud database:", error.message);
        process.exit(1);
    }
};

checkCloudDB();
