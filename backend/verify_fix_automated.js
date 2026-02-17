import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';
import Vehicle from './models/Vehicle.js';

dotenv.config();

const verifyFix = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected.');

        // 1. Create a dummy vehicle to get a valid vehicle ID
        const testVehicle = await Vehicle.create({
            model: 'Test Cab',
            type: 'economy',
            fuelType: 'Diesel',
            pricePerDay: 500,
            perKmRate: 12
        });
        console.log('Created test vehicle:', testVehicle._id);

        // 2. Mock fareBreakdown with object-based distanceCharge
        const fareBreakdown = {
            baseFare: 500,
            distanceCharge: {
                km: 100,
                rate: 12,
                cost: 1200
            },
            fuelCharge: 500,
            driverAllowance: 500,
            subtotal: 2700,
            taxPercent: 5,
            taxAmount: 135,
            totalAmount: 2835
        };

        // 3. Create a booking
        const bookingData = {
            pickupLocation: 'Test Pickup',
            dropoffLocation: 'Test Dropoff',
            rideType: 'rental',
            distance: 100,
            fareBreakdown: fareBreakdown,
            totalPrice: 2835,
            vehicle: testVehicle._id,
            status: 'scheduled'
        };

        console.log('Attempting to create booking with object-based distanceCharge...');
        const booking = await Booking.create(bookingData);
        console.log('Booking created successfully:', booking._id);

        // 4. Verify the saved data
        const savedBooking = await Booking.findById(booking._id);
        console.log('Retrieved booking fareBreakdown:', JSON.stringify(savedBooking.fareBreakdown, null, 2));

        if (typeof savedBooking.fareBreakdown.distanceCharge === 'object' && savedBooking.fareBreakdown.distanceCharge.cost === 1200) {
            console.log('SUCCESS: distanceCharge object saved and retrieved correctly.');
        } else {
            console.error('FAILURE: distanceCharge object not correctly saved.');
            process.exit(1);
        }

        if (savedBooking.vehicle.toString() === testVehicle._id.toString()) {
            console.log('SUCCESS: vehicle ID saved correctly.');
        } else {
            console.error('FAILURE: vehicle ID not correctly saved.');
            process.exit(1);
        }

        // Cleanup
        await Booking.findByIdAndDelete(booking._id);
        await Vehicle.findByIdAndDelete(testVehicle._id);
        console.log('Cleanup completed.');

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
        process.exit(0);

    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
};

verifyFix();
