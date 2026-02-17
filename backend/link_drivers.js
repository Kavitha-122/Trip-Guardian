import mongoose from 'mongoose';
import User from './models/User.js';
import Driver from './models/Driver.js';
import dotenv from 'dotenv';

dotenv.config();

const linkDrivers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');

        const drivers = await Driver.find({ user: { $exists: false } });
        console.log(`Found ${drivers.length} unlinked drivers.`);

        for (const driver of drivers) {
            // Find a user with role 'driver' that matches name or phone
            const user = await User.findOne({
                role: 'driver',
                $or: [
                    { name: driver.name },
                    { phone: driver.phone }
                ]
            });

            if (user) {
                driver.user = user._id;
                await driver.save();
                console.log(`Linked driver ${driver.name} to user ${user.email}`);
            } else {
                console.log(`Could not find user for driver ${driver.name}. Creating dummy user...`);
                // If no user exists, we might need to create one to allow login, 
                // but for now let's just log it. In a real scenario, the driver would register as a user first.
            }
        }

        process.exit(0);
    } catch (err) {
        console.error('Error linking drivers:', err);
        process.exit(1);
    }
};

linkDrivers();
