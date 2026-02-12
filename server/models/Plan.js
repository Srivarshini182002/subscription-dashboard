const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String }, // Short description for the card
    features: [{ type: String }], // Array of strings describing features
    duration: { type: Number, required: true }, // duration in days
    recommended: { type: Boolean, default: false }, // For "Most Popular" badge
}, { timestamps: true });

module.exports = mongoose.model('Plan', planSchema);
