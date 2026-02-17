import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();
const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const user = await User.findById('695e6195d132b93f7bc94d36');
        console.log(user ? `User Found: ${user.name} (${user.role})` : 'User NOT Found');
        process.exit(0);
    } catch (err) { console.error(err); process.exit(1); }
};
checkUser();
