import mongoose from 'mongoose';
import Vehicle from './models/Vehicle.js';
import dotenv from 'dotenv';
dotenv.config();

const test = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const v = new Vehicle({
            model: 'Test',
            type: 'Economy',
            fuelType: 'Petrol',
            pricePerDay: 1000,
            perKmRate: 10,
            pickupLocation: 'X',
            dropoffLocation: 'Y'
        });
        await v.validate();
        console.log('Validation passed');
    } catch (err) {
        console.error('Validation FAILED:');
        console.error(Object.keys(err.errors).join(', '));
    }
    process.exit();
}
test();
