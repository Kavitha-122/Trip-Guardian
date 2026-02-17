import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian')
    .then(async () => {
        console.log('Connected to MongoDB');
        try {
            const booking = await Booking.findById('6960e10cbec7cb8983f0748d');
            if (booking) {
                console.log('\n=== Ongoing Booking Details ===');
                console.log(`ID: ${booking._id}`);
                console.log(`Status: ${booking.status}`);
                console.log(`Tracking Token: ${booking.trackingToken}`);
                console.log('\n=== LOCAL LINK (Use this on your computer) ===');
                console.log(`http://localhost:5173/track/${booking._id}?token=${booking.trackingToken}`);
                console.log('\n=== SMS LINK (What was sent to phone) ===');
                console.log(`https://ai-cab-tracking.web.app/track/${booking._id}?token=${booking.trackingToken}`);
            } else {
                console.log('Booking NOT found');
            }
        } catch (err) {
            console.error(err);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => console.log(err));
