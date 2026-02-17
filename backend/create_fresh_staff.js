import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const createTestStaff = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const email = 'teststaff_antigravity@example.com';
        const password = 'Password123!';

        // Remove existing if any
        await User.deleteOne({ email });

        // Create new staff
        const user = await User.create({
            name: 'Test Staff',
            email,
            password,
            role: 'staff'
        });

        console.log(`Test staff created: ${email} / ${password}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
createTestStaff();
