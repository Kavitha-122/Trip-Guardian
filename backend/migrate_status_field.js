import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Driver from './models/Driver.js';
import Vehicle from './models/Vehicle.js';

dotenv.config();

const migrateDriversAndVehicles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('✓ MongoDB Connected\n');

        // Update all drivers without a status field
        const driversResult = await Driver.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'active' } }
        );
        console.log(`✓ Updated ${driversResult.modifiedCount} drivers to have status='active'`);

        // Update all vehicles without a status field
        const vehiclesResult = await Vehicle.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'active' } }
        );
        console.log(`✓ Updated ${vehiclesResult.modifiedCount} vehicles to have status='active'`);

        // Show current state
        const allDrivers = await Driver.find({});
        console.log(`\n--- Current Driver Status ---`);
        console.log(`Total drivers: ${allDrivers.length}`);
        allDrivers.forEach((driver, index) => {
            console.log(`${index + 1}. ${driver.name} - isAvailable: ${driver.isAvailable}, status: ${driver.status}`);
        });

        const allVehicles = await Vehicle.find({});
        console.log(`\n--- Current Vehicle Status ---`);
        console.log(`Total vehicles: ${allVehicles.length}`);
        allVehicles.forEach((vehicle, index) => {
            console.log(`${index + 1}. ${vehicle.model} - isAvailable: ${vehicle.isAvailable}, status: ${vehicle.status}`);
        });

        await mongoose.connection.close();
        console.log('\n✓ Migration complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration error:', error);
        process.exit(1);
    }
};

migrateDriversAndVehicles();
