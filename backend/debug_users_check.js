import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');

        try {
            const count = await User.countDocuments();
            console.log(`Total Users in DB: ${count}`);

            if (count > 0) {
                const users = await User.find().limit(5).select('name email role');
                console.log('First 5 users:', JSON.stringify(users, null, 2));
            } else {
                console.log('No users found in the database.');
            }

        } catch (error) {
            console.error('Error querying users:', error);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(err => {
        console.error('MongoDB connection error:', err);
    });
