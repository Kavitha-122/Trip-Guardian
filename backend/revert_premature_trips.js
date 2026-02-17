import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';

dotenv.config();

const revertTrips = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');

        // Find trips that were completed but don't have an actualReturnTime (prematurely completed by old automation)
        const result = await Booking.updateMany(
            {
                status: 'completed',
                actualReturnTime: { $exists: false }
            },
            { $set: { status: 'ongoing' } }
        );

        console.log('Data Correction Result:', JSON.stringify(result, null, 2));
        process.exit(0);
    } catch (err) {
        console.error('Error during data correction:', err);
        process.exit(1);
    }
};

revertTrips();
