const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const Plan = require('./models/Plan');

const viewPlans = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        const plans = await Plan.find({});
        console.log("\n--- Plans in Database ---");
        console.log(JSON.stringify(plans, null, 2));
        console.log("-------------------------\n");

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

viewPlans();
