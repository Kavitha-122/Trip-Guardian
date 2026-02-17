import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian')
    .then(async () => {
        console.log('Connected to MongoDB');
        try {
            const booking = await Booking.findById('6960db06bec7cb8983f0738a');
            if (booking) {
                console.log('Booking Found:');
                console.log('ID:', booking._id);
                console.log('Status:', booking.status);
                console.log('Tracking Token:', booking.trackingToken);
                console.log('Token Expiry:', booking.trackingTokenExpiry);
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
