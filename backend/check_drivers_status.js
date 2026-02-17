import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Driver from './models/Driver.js';

dotenv.config();

const checkDrivers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('✓ MongoDB Connected');

        const allDrivers = await Driver.find({});
        console.log(`\nTotal drivers in database: ${allDrivers.length}`);

        const availableDrivers = await Driver.find({ isAvailable: true });
        console.log(`Drivers with isAvailable=true: ${availableDrivers.length}`);

        const activeDrivers = await Driver.find({ status: 'active' });
        console.log(`Drivers with status='active': ${activeDrivers.length}`);

        const activeAndAvailable = await Driver.find({ status: 'active', isAvailable: true });
        console.log(`Drivers with status='active' AND isAvailable=true: ${activeAndAvailable.length}`);

        console.log('\n--- Driver Details ---');
        allDrivers.forEach((driver, index) => {
            console.log(`${index + 1}. ${driver.name}`);
            console.log(`   isAvailable: ${driver.isAvailable}`);
            console.log(`   status: ${driver.status || 'undefined'}`);
            console.log(`   _id: ${driver._id}`);
        });

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkDrivers();
