const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Plan = require('./models/Plan');
const connectDB = require('./config/db');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

connectDB();

const seedPlans = async () => {
    try {
        await Plan.deleteMany();

        const plans = [
            {
                name: 'Basic',
                price: 9.99,
                description: 'Perfect for getting started',
                features: ['Access to basic content', 'Email support', 'SD streaming'],
                duration: 30,
                recommended: false
            },
            {
                name: 'Pro',
                price: 19.99,
                description: 'Best for professionals',
                features: ['Access to all content', 'Priority support', 'HD streaming', 'Offline downloads'],
                duration: 30,
                recommended: true
            },
            {
                name: 'Enterprise',
                price: 49.99,
                description: 'For large teams',
                features: ['All Pro features', '24/7 Support', '4K streaming', 'Multiple profiles'],
                duration: 30,
                recommended: false
            }
        ];

        await Plan.insertMany(plans);
        console.log('Plans seeded successfully');
        process.exit();
    } catch (error) {
        console.error('Error seeding plans:', error);
        process.exit(1);
    }
};

seedPlans();
