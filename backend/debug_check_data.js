import mongoose from 'mongoose';
import Location from './models/Location.js';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian', {})
    .then(async () => {
        console.log('Connected to DB');

        const bookingCount = await Booking.countDocuments({ status: 'ongoing' });
        console.log(`Ongoing Bookings: ${bookingCount}`);

        const locCount = await Location.countDocuments({});
        console.log(`Total Location Records: ${locCount}`);

        if (locCount > 0) {
            const lastLoc = await Location.findOne().sort({ timestamp: -1 });
            console.log('Last Location Update:', lastLoc);
        } else {
            console.log('NO LOCATION DATA FOUND. The tracking page is likely not sending updates.');
        }

        const activeBookings = await Booking.find({
            trackingToken: { $exists: true },
            status: { $in: ['scheduled', 'ongoing'] }
        });
        console.log(`Bookings with Tokens: ${activeBookings.length}`);
    })
    .catch(err => console.error(err))
    .finally(() => mongoose.disconnect());
