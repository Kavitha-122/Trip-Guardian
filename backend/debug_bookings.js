import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian', {})
    .then(async () => {
        console.log('Connected to DB');
        const bookings = await Booking.find({});
        console.log(`Found ${bookings.length} bookings.`);

        bookings.forEach(b => {
            console.log(`ID: ${b._id}`);
            console.log(`  Status: ${b.status}`);
            console.log(`  Date: ${b.date}`);
            console.log(`  Time: ${b.time}`);
            console.log(`  Phone: ${b.customerPhone}`);
            console.log(`  Vehicle: ${b.vehicle}`);
            console.log('---');
        });

    })
    .catch(err => console.error(err))
    .finally(() => mongoose.disconnect());
