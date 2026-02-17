import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian')
    .then(async () => {
        console.log('Connected to MongoDB');
        try {
            // Get all bookings for debugging
            const bookings = await Booking.find().sort({ createdAt: -1 }).limit(3);
            console.log('\n=== Latest 3 Bookings ===');
            bookings.forEach(b => {
                console.log(`\nID: ${b._id}`);
                console.log(`Status: ${b.status}`);
                console.log(`Customer: ${b.customerName}`);
                console.log(`Date: ${b.date}`);
                console.log(`Pickup: ${b.pickupLocation}`);
            });
        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.log(err));
