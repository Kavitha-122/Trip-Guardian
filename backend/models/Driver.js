import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    cabNumber: { type: String, required: true }, // Car Number
    imageUrl: { type: String }, // URL profile photo
    age: { type: Number },
    licenseNumber: { type: String, unique: true },
    experience: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    isAvailable: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: true },
    numberOfRatings: { type: Number, default: 0 },
    driverRatingSum: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['active', 'assigned', 'inactive'],
        default: 'inactive'
    }
}, { timestamps: true });

export default mongoose.model('Driver', driverSchema);
