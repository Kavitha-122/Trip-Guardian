import mongoose from 'mongoose';
import Driver from './models/Driver.js';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';

dotenv.config();

const syncRatings = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');

        const drivers = await Driver.find();
        console.log(`Syncing ${drivers.length} drivers...`);

        for (const driver of drivers) {
            const reviews = await Booking.find({ driver: driver._id, driverRating: { $exists: true } });

            if (reviews.length > 0) {
                const sum = reviews.reduce((acc, curr) => acc + curr.driverRating, 0);
                driver.numberOfRatings = reviews.length;
                driver.driverRatingSum = sum;
                driver.rating = Number((sum / reviews.length).toFixed(1));
                await driver.save();
                console.log(`Updated driver ${driver.name}: ${driver.rating} (${reviews.length} ratings)`);
            } else {
                // Keep default if no ratings
                driver.numberOfRatings = 0;
                driver.driverRatingSum = 0;
                driver.rating = 4.5;
                await driver.save();
                console.log(`Reset driver ${driver.name} to default 4.5 (no ratings found)`);
            }
        }

        process.exit(0);
    } catch (err) {
        console.error('Error syncing ratings:', err);
        process.exit(1);
    }
};

syncRatings();
