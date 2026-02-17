import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

dotenv.config();

const createTestUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected to MongoDB');

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        await User.deleteMany({ email: 'testuser@example.com' });
        await User.create({
            name: 'Test User',
            email: 'testuser@example.com',
            password: hashedPassword,
            role: 'user'
        });

        await User.deleteMany({ email: 'teststaff@example.com' });
        await User.create({
            name: 'Test Staff',
            email: 'teststaff@example.com',
            password: hashedPassword,
            role: 'staff'
        });

        console.log('Test user created: testuser@example.com / password123');
        console.log('Test staff created: teststaff@example.com / password123');

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

createTestUser();
