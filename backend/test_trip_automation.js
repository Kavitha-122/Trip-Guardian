import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';
import Driver from './models/Driver.js';
import Vehicle from './models/Vehicle.js';

dotenv.config();

const testTripAutomation = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('✓ MongoDB Connected');

        // Clean up any test bookings
        await Booking.deleteMany({ customerName: 'TEST_AUTOMATION' });
        console.log('✓ Cleaned up previous test data');

        // Get a test driver and vehicle
        let driver = await Driver.findOne({ isAvailable: true });
        let vehicle = await Vehicle.findOne({ isAvailable: true });

        if (!driver || !vehicle) {
            console.log('⚠ No available driver/vehicle found. Creating test data...');
            driver = await Driver.create({
                name: 'Test Driver',
                phone: '1234567890',
                cabNumber: 'TEST-001',
                status: 'active',
                isAvailable: true
            });
            vehicle = await Vehicle.create({
                model: 'Test Vehicle',
                type: 'Sedan',
                fuelType: 'Petrol',
                pricePerDay: 1000,
                perKmRate: 12,
                status: 'active',
                isAvailable: true
            });
        }

        console.log(`✓ Using Driver: ${driver.name} (${driver._id})`);
        console.log(`✓ Using Vehicle: ${vehicle.model} (${vehicle._id})`);

        // TEST 1: Create a booking that should start immediately
        const now = new Date();
        const startTime = new Date(now.getTime() - 2 * 60000); // 2 minutes ago
        const endTime = new Date(now.getTime() + 5 * 60000); // 5 minutes from now

        const testBooking = await Booking.create({
            customerName: 'TEST_AUTOMATION',
            customerPhone: '9999999999',
            pickupLocation: 'Test Pickup',
            dropoffLocation: 'Test Drop',
            date: startTime.toISOString().split('T')[0],
            time: startTime.toTimeString().split(' ')[0].substring(0, 5),
            tripStartTime: startTime,
            tripEndTime: endTime,
            rideType: 'point-to-point',
            status: 'scheduled',
            driver: driver._id,
            vehicle: vehicle._id,
            totalPrice: 500,
            fareBreakdown: {
                baseFare: 40,
                distanceCharge: 100,
                fuelCharge: 50,
                driverAllowance: 0,
                taxAmount: 34.2,
                totalAmount: 224.2
            }
        });

        console.log(`\n✓ Created test booking: ${testBooking._id}`);
        console.log(`  Status: ${testBooking.status}`);
        console.log(`  Start Time: ${testBooking.tripStartTime}`);
        console.log(`  End Time: ${testBooking.tripEndTime}`);

        // Wait for automation service to process (it runs every 60 seconds)
        console.log('\n⏳ Waiting 65 seconds for automation service to process...');
        await new Promise(resolve => setTimeout(resolve, 65000));

        // Check if booking status changed to 'ongoing'
        const updatedBooking = await Booking.findById(testBooking._id);
        const updatedDriver = await Driver.findById(driver._id);
        const updatedVehicle = await Vehicle.findById(vehicle._id);

        console.log('\n📊 RESULTS AFTER AUTOMATION:');
        console.log(`  Booking Status: ${updatedBooking.status} (Expected: ongoing)`);
        console.log(`  Driver Status: ${updatedDriver.status} (Expected: assigned)`);
        console.log(`  Driver Available: ${updatedDriver.isAvailable} (Expected: false)`);
        console.log(`  Vehicle Status: ${updatedVehicle.status} (Expected: assigned)`);
        console.log(`  Vehicle Available: ${updatedVehicle.isAvailable} (Expected: false)`);

        // Verify results
        let passed = true;
        if (updatedBooking.status !== 'ongoing') {
            console.log('❌ FAIL: Booking should be "ongoing"');
            passed = false;
        }
        if (updatedDriver.status !== 'assigned') {
            console.log('❌ FAIL: Driver should be "assigned"');
            passed = false;
        }
        if (updatedDriver.isAvailable !== false) {
            console.log('❌ FAIL: Driver should not be available');
            passed = false;
        }
        if (updatedVehicle.status !== 'assigned') {
            console.log('❌ FAIL: Vehicle should be "assigned"');
            passed = false;
        }
        if (updatedVehicle.isAvailable !== false) {
            console.log('❌ FAIL: Vehicle should not be available');
            passed = false;
        }

        if (passed) {
            console.log('\n✅ TEST 1 PASSED: Trip started successfully!');
        } else {
            console.log('\n❌ TEST 1 FAILED');
        }

        // TEST 2: Update end time to past and verify completion
        console.log('\n\n🔄 TEST 2: Testing trip completion...');
        const pastEndTime = new Date(now.getTime() - 1 * 60000); // 1 minute ago
        await Booking.findByIdAndUpdate(testBooking._id, { tripEndTime: pastEndTime });
        console.log('✓ Updated trip end time to the past');

        console.log('⏳ Waiting 65 seconds for automation service to complete trip...');
        await new Promise(resolve => setTimeout(resolve, 65000));

        const completedBooking = await Booking.findById(testBooking._id);
        const releasedDriver = await Driver.findById(driver._id);
        const releasedVehicle = await Vehicle.findById(vehicle._id);

        console.log('\n📊 RESULTS AFTER COMPLETION:');
        console.log(`  Booking Status: ${completedBooking.status} (Expected: completed)`);
        console.log(`  Driver Status: ${releasedDriver.status} (Expected: active)`);
        console.log(`  Driver Available: ${releasedDriver.isAvailable} (Expected: true)`);
        console.log(`  Vehicle Status: ${releasedVehicle.status} (Expected: active)`);
        console.log(`  Vehicle Available: ${releasedVehicle.isAvailable} (Expected: true)`);

        let passed2 = true;
        if (completedBooking.status !== 'completed') {
            console.log('❌ FAIL: Booking should be "completed"');
            passed2 = false;
        }
        if (releasedDriver.status !== 'active') {
            console.log('❌ FAIL: Driver should be "active"');
            passed2 = false;
        }
        if (releasedDriver.isAvailable !== true) {
            console.log('❌ FAIL: Driver should be available');
            passed2 = false;
        }
        if (releasedVehicle.status !== 'active') {
            console.log('❌ FAIL: Vehicle should be "active"');
            passed2 = false;
        }
        if (releasedVehicle.isAvailable !== true) {
            console.log('❌ FAIL: Vehicle should be available');
            passed2 = false;
        }

        if (passed2) {
            console.log('\n✅ TEST 2 PASSED: Trip completed and resources released!');
        } else {
            console.log('\n❌ TEST 2 FAILED');
        }

        // Cleanup
        await Booking.deleteMany({ customerName: 'TEST_AUTOMATION' });
        console.log('\n✓ Cleaned up test data');

        if (passed && passed2) {
            console.log('\n🎉 ALL TESTS PASSED! Trip automation is working correctly.');
        } else {
            console.log('\n⚠ SOME TESTS FAILED. Please review the automation service.');
        }

        await mongoose.connection.close();
        process.exit(0);

    } catch (error) {
        console.error('❌ Test Error:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
};

testTripAutomation();
