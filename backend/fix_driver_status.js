import mongoose from 'mongoose';
import Driver from './models/Driver.js';
import dotenv from 'dotenv';

dotenv.config();

const fixStatus = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const result = await Driver.updateMany({ status: 'active' }, { status: 'inactive', isAvailable: false });
        console.log(`Updated ${result.modifiedCount} drivers to inactive.`);
        process.exit(0);
    } catch (err) {
        console.error('Error fixing status:', err);
        process.exit(1);
    }
};

fixStatus();
