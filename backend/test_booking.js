import Booking from './models/Booking.js';
import Trip from './models/Trip.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const testBooking = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");

        // 1. Check counts
        const bookingCount = await Booking.countDocuments();
        const tripCount = await Trip.countDocuments();
        console.log(`Current Bookings: ${bookingCount}`);
        console.log(`Current Trips: ${tripCount}`);

        // 2. Create a dummy booking using the controller-like logic
        const newBooking = await Booking.create({
            pickupLocation: "Test Pol",
            dropoffLocation: "Test Dol",
            distance: 146.2,
            totalPrice: 1500,
            status: 'confirmed',
            rideType: 'economy',
            fareBreakdown: {
                baseFare: 80,
                distanceCharge: 1000,
                surge: 0,
                tax: 200,
                subtotal: 1300
            }
        });

        console.log("Created Booking ID:", newBooking._id);

        // 3. Check counts again
        const bookingCountAfter = await Booking.countDocuments();
        const tripCountAfter = await Trip.countDocuments();
        console.log(`Bookings after: ${bookingCountAfter}`);
        console.log(`Trips after: ${tripCountAfter}`);

        if (bookingCountAfter > bookingCount) {
            console.log("SUCCESS: Data saved to 'bookings' collection.");
        } else {
            console.log("FAIL: Data NOT saved to 'bookings'.");
        }

        mongoose.disconnect();
    } catch (e) {
        console.error(e);
    }
};

testBooking();
