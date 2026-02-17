import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const fixRole = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const result = await User.updateOne({ email: /anu@gmail.com/i }, { role: 'staff' });
        console.log('Fixed role for email matching anu@gmail.com:', result);
        process.exit(0);
    } catch (err) {
        console.error('Error fixing role:', err);
        process.exit(1);
    }
};

fixRole();
