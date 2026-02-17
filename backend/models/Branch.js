import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema({
    branchId: { type: String, required: true, unique: true },
    branchName: { type: String, required: true },
    city: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    activeVehiclesCount: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Branch', branchSchema);
