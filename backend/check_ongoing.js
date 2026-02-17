import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian')
    .then(async () => {
        console.log('Connected to MongoDB');
        try {
            const ongoingBookings = await Booking.find({ status: 'ongoing' });
            console.log(`\n=== Found ${ongoingBookings.length} ONGOING Bookings ===`);
            ongoingBookings.forEach(b => {
                console.log(`\nID: ${b._id}`);
                console.log(`Customer: ${b.customerName}`);
                console.log(`Pickup: ${b.pickupLocation}`);
                console.log(`Total: ₹${b.totalPrice}`);
                console.log(`Date: ${b.date}`);
            });
        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.log(err));
