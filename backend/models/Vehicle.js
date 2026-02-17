import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
    model: { type: String, required: true }, // e.g., "Toyota Innova"
    type: { type: String, required: true }, // e.g., "SUV", "Sedan"
    fuelType: { type: String, required: true }, // e.g., "Diesel", "Electric"
    pickupLocation: { type: String },
    dropoffLocation: { type: String },
    pickupBranch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    returnBranch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    pricePerDay: { type: Number, required: true },
    perKmRate: { type: Number, required: true, default: 12 },
    rating: { type: Number, default: 0 },
    numberOfRatings: { type: Number, default: 0 },
    ratingSum: { type: Number, default: 0 },
    image: { type: String }, // URL to image
    features: [String], // ["AC", "GPS", "Music System"]
    isAvailable: { type: Boolean, default: true },
    currentBranchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    homeBranchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    status: {
        type: String,
        enum: ['available', 'booked', 'maintenance'],
        default: 'available'
    }
}, { timestamps: true });

export default mongoose.model('Vehicle', vehicleSchema);
