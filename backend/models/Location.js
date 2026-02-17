import mongoose from 'mongoose';

const locationSchema = new mongoose.Schema({
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    trackingToken: {
        type: String,
        required: true,
        // unique: true  <-- REMOVED because we need multiple location points per token
    },
    coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    speed: {
        type: Number,
        default: 0
    },
    heading: {
        type: Number,
        default: 0
    },
    timestamp: {
        type: Date,
        default: Date.now,
        index: { expires: '24h' } // Auto-delete after 24 hours
    }
}, { timestamps: true });

// Index for efficient querying by booking and time
locationSchema.index({ bookingId: 1, timestamp: -1 });

const Location = mongoose.model('Location', locationSchema);
export default Location;
