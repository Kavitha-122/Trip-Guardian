import mongoose from 'mongoose';

const driverActivitySchema = new mongoose.Schema({
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    actionType: {
        type: String,
        required: true,
        enum: ['RIDE_ACCEPTED', 'TRIP_STARTED', 'TRIP_COMPLETED']
    },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    description: { type: String },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('DriverActivity', driverActivitySchema);
