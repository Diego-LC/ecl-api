const mongoose = require('mongoose');

const MapSchema = new mongoose.Schema({
    name: { type: String, required: true },
    coordinates: { type: [Number], required: true },
    description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Map', MapSchema);
