const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');
const Payment = require('../models/Payment');
const mongoose = require('mongoose');
const stripe = require('../utils/stripe');
const User = require('../models/User');

// @desc    Create Stripe Checkout Session
// @route   POST /api/subscriptions/create-checkout-session
// @access  Private
const createCheckoutSession = async (req, res) => {
    try {
        const { planId } = req.body;
        const plan = await Plan.findById(planId);
        if (!plan) {
            return res.status(404).json({ message: 'Plan not found' });
        }

        const user = await User.findById(req.user.id);

        // CHECK FOR MOCK MODE
        const stripeKey = process.env.STRIPE_SECRET_KEY;
        if (!stripeKey || stripeKey.includes('YOUR_STRIPE_SECRET_KEY')) {
            console.log('Using MOCK Payment Flow');
            const mockSessionId = `mock_sess_${Date.now()}`;
            const successUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/success?session_id=${mockSessionId}&planId=${planId}`;
            return res.status(200).json({ url: successUrl });
        }

        let stripeCustomerId = user.stripeCustomerId;

        // Create Stripe Customer if not exists
        if (!stripeCustomerId) {
            const customer = await stripe.customers.create({
                email: user.email,
                name: user.name,
                metadata: {
                    userId: user._id.toString()
                }
            });
            stripeCustomerId = customer.id;
            user.stripeCustomerId = stripeCustomerId;
            await user.save();
        }

        // Create Checkout Session
        const session = await stripe.checkout.sessions.create({
            customer: stripeCustomerId,
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: plan.name,
                            description: plan.features.join(', '),
                        },
                        unit_amount: plan.price * 100, // Amount in cents
                        recurring: {
                            interval: 'month', // Assuming monthly plans from context
                        },
                    },
                    quantity: 1,
                },
            ],
            mode: 'subscription',
            success_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/success?session_id={CHECKOUT_SESSION_ID}&planId=${planId}`,
            cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/cancel`,
            metadata: {
                userId: user._id.toString(),
                planId: planId,
            },
        });

        res.status(200).json({ url: session.url });

    } catch (error) {
        console.error('Stripe Session Error:', error);
        res.status(500).json({ message: 'Error creating checkout session' });
    }
};

// @desc    Verify Payment and Create Subscription
// @route   POST /api/subscriptions/verify-payment
// @access  Private
const verifyPayment = async (req, res) => {
    try {
        const { sessionId, planId } = req.body;

        if (!sessionId || !planId) {
            return res.status(400).json({ message: 'Missing sessionId or planId' });
        }

        if (sessionId.startsWith('mock_')) {
            console.log('Verifying MOCK Payment');
            // MOCK VERIFICATION
            const plan = await Plan.findById(planId);
            if (!plan) return res.status(404).json({ message: 'Plan not found' });

            const startDate = new Date();
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 30);

            // Deactivate old active subscriptions
            await Subscription.updateMany(
                { user: req.user.id, status: 'active' },
                { status: 'expired' }
            );

            const subscription = await Subscription.create({
                user: req.user.id,
                plan: plan._id,
                startDate,
                endDate,
                status: 'active',
                stripeSubscriptionId: `mock_sub_${Date.now()}`
            });

            await Payment.create({
                user: req.user.id,
                plan: plan._id,
                amount: plan.price * 100, // stored in cents usually
                status: 'completed',
                stripePaymentId: `mock_pi_${Date.now()}`
            });

            return res.status(200).json(subscription);
        }

        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status === 'paid') {
            const plan = await Plan.findById(planId);
            if (!plan) {
                return res.status(404).json({ message: 'Plan not found during verification' });
            }

            // Calculate end date (1 month)
            const startDate = new Date();
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + 30); // Assuming 30 days for simplicity

            // Create or Update Subscription
            // Deactivate old active subscriptions?
            await Subscription.updateMany(
                { user: req.user.id, status: 'active' },
                { status: 'expired' } // or cancelled
            );


            const subscription = await Subscription.create({
                user: req.user.id,
                plan: plan._id,
                startDate,
                endDate,
                status: 'active',
                stripeSubscriptionId: session.subscription
            });

            // Create Payment record
            await Payment.create({
                user: req.user.id,
                plan: plan._id,
                amount: session.amount_total / 100,
                status: 'completed',
                stripePaymentId: session.payment_intent
            });

            res.status(200).json(subscription);

        } else {
            res.status(400).json({ message: 'Payment not successful' });
        }

    } catch (error) {
        console.error('Verify Payment Error:', error);
        res.status(500).json({ message: 'Error verifying payment' });
    }
};

// Keep existing subscribe for fallback or legacy, but above are preferred
const subscribe = async (req, res) => {
    // ... existing implementation
    res.status(400).json({ message: 'Please use checkout session' });
};

// @desc    Get my active subscription
// @route   GET /api/subscriptions/my-subscription
// @access  Private
const getMySubscription = async (req, res) => {
    try {
        // Find the latest active subscription
        const subscription = await Subscription.findOne({
            user: req.user.id,
            status: 'active',
            endDate: { $gt: new Date() } // Ensure it's not expired
        }).populate('plan').sort({ startDate: -1 });

        res.status(200).json(subscription || null); // Return null if no active sub
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all subscriptions (Admin)
// @route   GET /api/admin/subscriptions
// @access  Private/Admin
const getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Subscription.find().populate('user', 'name email').populate('plan', 'name price');
        res.status(200).json(subscriptions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/subscriptions/dashboard-stats
// @access  Private
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user.id;

        // Active Subscriptions Count
        const activeSubsCount = await Subscription.countDocuments({
            user: userId,
            status: 'active',
            endDate: { $gt: new Date() }
        });

        // Total Spent
        const payments = await Payment.find({ user: userId, status: 'completed' });
        const totalSpent = payments.reduce((acc, curr) => acc + curr.amount, 0);

        // Recent Activity (limit 3)
        const recentActivity = await Payment.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(3)
            .populate('plan', 'name price');

        // Calculator Weekly Usage (Last 7 Days of Payments)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // Include today + 6 days back
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const weeklyPayments = await Payment.aggregate([
            {
                $match: {
                    user: new mongoose.Types.ObjectId(userId),
                    status: 'completed',
                    createdAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    count: { $sum: 1 }, // Count number of payments/subscriptions per day
                    // totalAmount: { $sum: "$amount" } // Alternative: sum of amounts
                }
            }
        ]);

        // Create an array of 7 days filled with 0s
        const weeklyUsage = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateString = d.toISOString().split('T')[0];

            const dayData = weeklyPayments.find(p => p._id === dateString);
            // Default to 0, or normalize to percent if needed (e.g. max 100). 
            // For now, let's just return raw counts or a "score" based on activity.
            // If the chart expects 0-100, we might need to scale it. 
            // Let's assume 1 subscription = 20% usage increment for visual effect, capped at 100%
            const count = dayData ? dayData.count : 0;
            weeklyUsage.push(Math.min(count * 20, 100));
        }

        res.status(200).json({
            activeSubsCount,
            totalSpent,
            recentActivity,
            weeklyUsage
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    subscribe,
    createCheckoutSession,
    verifyPayment,
    getMySubscription,
    getAllSubscriptions,
    getDashboardStats
};
