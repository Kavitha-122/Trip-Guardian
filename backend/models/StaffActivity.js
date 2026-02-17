import mongoose from 'mongoose';

const staffActivitySchema = new mongoose.Schema({
    staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    actionType: {
        type: String,
        required: true,
        enum: ['PICKUP_CONFIRMED', 'RETURN_CONFIRMED', 'PAYMENT_SUCCESS']
    },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
    description: { type: String },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('StaffActivity', staffActivitySchema);
