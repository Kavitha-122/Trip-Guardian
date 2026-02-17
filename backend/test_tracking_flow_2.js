import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian', {})
    .then(async () => {
        console.log('Connected to DB');

        const now = new Date();
        const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
        const timeStr = now.toTimeString().split(' ')[0].substring(0, 5); // HH:mm

        try {
            const booking = new Booking({
                pickupLocation: 'Test Pickup Logs 2',
                dropoffLocation: 'Test Dropoff Logs 2',
                date: dateStr,
                time: timeStr,
                status: 'scheduled',
                customerName: 'Test User Logs 2',
                customerPhone: process.env.TWILIO_PHONE_NUMBER,
                tripDetails: {
                    distance: 10,
                    baseFare: 100
                }
            });

            await booking.save();
            console.log('Test booking created:', booking._id);
        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.error(err));
