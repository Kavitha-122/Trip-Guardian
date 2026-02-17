import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import Driver from './models/Driver.js';
import dotenv from 'dotenv';

dotenv.config();

const fixBookingLinks = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');

        // Find bookings that have driverId (User ID) but are missing driver (Driver ID)
        const bookings = await Booking.find({
            driverId: { $exists: true },
            driver: { $exists: false }
        });

        console.log(`Found ${bookings.length} partially linked bookings.`);

        for (const booking of bookings) {
            const driver = await Driver.findOne({ user: booking.driverId });
            if (driver) {
                booking.driver = driver._id;
                await booking.save();
                console.log(`Linked booking ${booking._id} to driver record ${driver._id}`);
            }
        }

        process.exit(0);
    } catch (err) {
        console.error('Error fixing booking links:', err);
        process.exit(1);
    }
};

fixBookingLinks();
