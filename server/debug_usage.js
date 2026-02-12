const mongoose = require('mongoose');
const Payment = require('./models/Payment');
const User = require('./models/User');
require('dotenv').config();

const run = async () => {
    try {
        if (!process.env.MONGO_URI) {
            console.error('MONGO_URI is missing in .env');
            process.exit(1);
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Get a user
        const user = await User.findOne();
        if (!user) {
            console.log('No users found.');
            return;
        }
        console.log(`Checking stats for user: ${user.name} (${user._id})`);

        // 2. Check total payments for this user
        const totalPayments = await Payment.countDocuments({ user: user._id });
        console.log(`Total payments for user: ${totalPayments}`);

        // 3. Check recent payments (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);
        console.log(`Checking payments since: ${sevenDaysAgo.toISOString()} (Local: ${sevenDaysAgo.toString()})`);

        const recentPayments = await Payment.find({
            user: user._id,
            createdAt: { $gte: sevenDaysAgo }
        });
        console.log(`Found ${recentPayments.length} payments in last 7 days.`);
        recentPayments.forEach(p => console.log(` - Payment: ${p.amount}, Date: ${p.createdAt}`));

        // 4. Run Aggregation Logic
        const weeklyPayments = await Payment.aggregate([
            {
                $match: {
                    user: user._id, // Match the user object
                    status: 'completed',
                    createdAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }
                }
            }
        ]);
        console.log('Aggregation Result (Raw):', weeklyPayments);

        // 5. Generate Weekly Usage Array
        const weeklyUsage = [];
        console.log('Generating buckets:');
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateString = d.toISOString().split('T')[0];

            const dayData = weeklyPayments.find(p => p._id === dateString);
            const count = dayData ? dayData.count : 0;
            const finalVal = Math.min(count * 20, 100);

            console.log(` - Date: ${dateString}, Count: ${count}, Val: ${finalVal}`);
            weeklyUsage.push(finalVal);
        }

        console.log('Final Weekly Usage Array:', weeklyUsage);

        // Optional: Create a dummy payment for today to verify it ups the count
        // const Plan = require('./models/Plan');
        // const plan = await Plan.findOne();
        // if(plan) {
        //     await Payment.create({
        //         user: user._id,
        //         plan: plan._id,
        //         amount: plan.price,
        //         status: 'completed'
        //     });
        //     console.log('Created a dummy payment for today.');
        // }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
