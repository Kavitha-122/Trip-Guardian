import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Driver from './models/Driver.js';

dotenv.config();

const testDriverQuery = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('✓ MongoDB Connected\n');

        // Test the exact query used in booking controller
        const driver = await Driver.findOne({ isAvailable: true, status: 'active' });

        if (driver) {
            console.log('✅ SUCCESS: Found available driver!');
            console.log(`   Name: ${driver.name}`);
            console.log(`   Phone: ${driver.phone}`);
            console.log(`   Cab Number: ${driver.cabNumber}`);
            console.log(`   Status: ${driver.status}`);
            console.log(`   Available: ${driver.isAvailable}`);
        } else {
            console.log('❌ FAIL: No available drivers found');

            // Debug: show all drivers
            const allDrivers = await Driver.find({});
            console.log(`\nTotal drivers: ${allDrivers.length}`);
            allDrivers.forEach((d, i) => {
                console.log(`${i + 1}. ${d.name} - status: ${d.status}, isAvailable: ${d.isAvailable}`);
            });
        }

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

testDriverQuery();
