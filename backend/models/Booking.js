import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    handledByStaffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rideType: { type: String },
    pickupLocation: { type: String, required: true },
    dropoffLocation: { type: String, required: true },
    pickupBranch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    returnBranch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch' },
    distance: { type: Number },
    date: { type: String }, // YYYY-MM-DD
    time: { type: String }, // HH:mm
    days: { type: Number, default: 1 },
    rentalStartTime: { type: Date },
    rentalEndTime: { type: Date },
    tripStartTime: { type: Date },
    tripEndTime: { type: Date },
    numberOfDays: { type: Number },
    actualPickupTime: { type: Date },
    actualReturnTime: { type: Date },
    driverStatus: {
        type: String,
        enum: ['pending', 'assigned'],
        default: 'pending'
    },
    estimatedKmPerDay: { type: Number },
    totalEstimatedKm: { type: Number },
    driverRequired: { type: Boolean, default: true },
    notes: { type: String },
    totalPrice: { type: Number },
    customerName: { type: String },
    customerPhone: { type: String },
    customerAddress: { type: String },
    fareBreakdown: {
        baseFare: Number,
        distanceCharge: mongoose.Schema.Types.Mixed,
        fuelCharge: Number,
        driverAllowance: Number,
        relocationFee: { type: Number, default: 0 },
        taxAmount: Number,
        totalAmount: Number,
        tax: Number,
        subtotal: Number
    },
    status: {
        type: String,
        enum: ['pending', 'booked', 'ongoing', 'completed', 'cancelled'],
        default: 'booked'
    },
    tripDetails: {
        distance: Number,
        baseFare: Number,
        driverCharge: Number,
        taxes: Number
    },
    trackingToken: { type: String },
    trackingTokenExpiry: { type: Date },
    lastLocation: {
        lat: Number,
        lng: Number,
        timestamp: Date,
        accuracy: Number
    },
    driverRating: { type: Number },
    driverFeedback: { type: String },
    vehicleRating: { type: Number },
    generalFeedback: { type: String },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['PhonePe', 'Google Pay', 'Paytm', 'Card', 'Cash', 'None'],
        default: 'None'
    },
    paymentDetails: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

// For rental bookings, the system assumes that the vehicle must be returned to the same pickup location.
// Pricing is calculated based on rental duration, estimated kilometers per day, fuel cost, driver allowance, and applicable taxes, rather than point-to-point distance.

export default mongoose.model('Booking', bookingSchema);
