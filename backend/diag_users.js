import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

const diagnostic = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const users = await User.find({});
        console.log('--- User Diagnostic ---');
        users.forEach(u => {
            const isHashed = u.password.startsWith('$2a$') || u.password.startsWith('$2b$');
            console.log(`Email: ${u.email}, Role: ${u.role}, PasswordHashed: ${isHashed}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};
diagnostic();
