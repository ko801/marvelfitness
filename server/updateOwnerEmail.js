
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");

const updateOwnerEmail = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "marvel_fitness"
        });

        const user = await User.findById(
            "6b1bb7cfe3608ef6de001e33"
        );

        if (!user) {
            console.log("Owner account not found. No changes made.");
            return;
        }

        if (user.email !== "komal.test@example.com") {
            console.log("Email does not match expected old email.");
            console.log("Current email:", user.email);
            console.log("No changes made.");
            return;
        }

        const existingUser = await User.findOne({
            email: "komalyadav1.in@gmail.com"
        });

        if (existingUser) {
            console.log("Your Gmail is already registered.");
            return;
        }

        user.email = "komalyadav1.in@gmail.com";
        await user.save();

        console.log("Owner email updated successfully!");
        console.log("New email:", user.email);

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

updateOwnerEmail();
