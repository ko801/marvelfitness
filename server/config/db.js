
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "marvel_fitness"
        });

        console.log("MongoDB Connected Successfully!");

        // Show connected database name
        console.log(
            "Connected Database:",
            mongoose.connection.db.databaseName
        );

        // Check all collections
        const collections = await mongoose.connection.db
            .listCollections()
            .toArray();

        console.log("Collections:");

        for (const collection of collections) {
            const count = await mongoose.connection.db
                .collection(collection.name)
                .countDocuments();

            console.log(
                collection.name,
                ":",
                count,
                "documents"
            );
        }

    } catch (error) {
        console.log("MongoDB Connection Error:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
