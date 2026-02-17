import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
    pickupLocation: {
        type: String,
        required: true
    },
    dropLocation: {
        type: String,
        required: true
    },
    googleDistanceKm: {
        type: Number,
        required: true
    },
    durationDays: {
        type: Number,
        required: true
    },
    chauffeur: {
        type: Boolean,
        default: false
    },
    baseFare: {
        type: Number,
        required: true
    },
    distanceCharge: {
        type: Number,
        required: true
    },
    fuelCharge: {
        type: Number,
        required: true
    },
    driverAllowance: {
        type: Number,
        required: true
    },
    tax: {
        type: Number,
        required: true
    },
    totalEstimate: {
        type: Number,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Trip = mongoose.model('Trip', tripSchema);

export default Trip;
