import mongoose from 'mongoose';

const adminActivitySchema = new mongoose.Schema({
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
    actionType: { type: String, required: true }, // e.g., 'ADD_VEHICLE', 'UPDATE_VEHICLE', 'MONITOR_TRIP'
    referenceId: { type: mongoose.Schema.Types.ObjectId }, // vehicle ID, trip ID, etc.
    description: { type: String },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('AdminActivity', adminActivitySchema);
