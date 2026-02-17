import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const getLatestLink = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const booking = await Booking.findOne().sort({ createdAt: -1 });
        if (booking) {
            const link = `http://localhost:5173/live-tracking/${booking._id}?token=${booking.trackingToken}`;
            fs.writeFileSync('latest_link.txt', link);
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
getLatestLink();
