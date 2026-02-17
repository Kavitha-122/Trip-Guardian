import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian', {})
    .then(async () => {
        console.log('Connected to DB');
        const count = await Booking.countDocuments({ status: 'scheduled' });
        console.log(`Scheduled bookings count: ${count}`);

        if (count > 0) {
            const bookings = await Booking.find({ status: 'scheduled' });
            bookings.forEach(b => {
                console.log(`Booking ${b._id}: ${b.date} ${b.time}, Phone: ${b.customerPhone}`);
            });
        }
    })
    .catch(err => console.error(err))
    .finally(() => mongoose.disconnect());
