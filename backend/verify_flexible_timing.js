import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Booking from './models/Booking.js';
import User from './models/User.js';
import Vehicle from './models/Vehicle.js';
import Branch from './models/Branch.js';
import Driver from './models/Driver.js';
import { pricingService } from './services/pricingService.js';

dotenv.config();

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB");

        // 1. Setup Test Data
        let testUser = await User.findOne({ email: 'test_user@example.com' });
        if (!testUser) {
            testUser = await User.create({
                name: 'Test User',
                email: 'test_user@example.com',
                password: 'password123',
                role: 'user'
            });
        }

        let testStaff = await User.findOne({ email: 'test_staff@example.com' });
        if (!testStaff) {
            testStaff = await User.create({
                name: 'Test Staff',
                email: 'test_staff@example.com',
                password: 'password123',
                role: 'staff'
            });
        }

        let testDriverUser = await User.findOne({ email: 'test_driver@example.com' });
        if (!testDriverUser) {
            testDriverUser = await User.create({
                name: 'Test Driver',
                email: 'test_driver@example.com',
                password: 'password123',
                role: 'driver'
            });
        }

        let testVehicle = await Vehicle.findOne({ plateNumber: 'TEST-FLX-01' });
        if (!testVehicle) {
            testVehicle = await Vehicle.create({
                model: 'Flexible Model S',
                plateNumber: 'TEST-FLX-01',
                type: 'Sedan',
                fuelType: 'Electric',
                pickupLocation: 'Test Branch',
                dropoffLocation: 'Test Branch',
                pricePerDay: 5000,
                perKmRate: 15,
                status: 'available',
                isAvailable: true
            });
        }

        let testBranch = await Branch.findOne({ branchId: 'BR-TEST-01' });
        if (!testBranch) {
            testBranch = await Branch.create({
                branchId: 'BR-TEST-01',
                branchName: 'Test Branch',
                city: 'Test City',
                latitude: 12.9716,
                longitude: 77.5946,
                activeVehiclesCount: 1
            });
        }

        console.log("✅ Test data prepared");

        // 2. Create Booking
        const bookingData = {
            user: testUser._id,
            vehicle: testVehicle._id,
            pickupLocation: 'Test Branch',
            dropoffLocation: 'Test Branch', // Added
            pickupBranch: testBranch._id,
            returnBranch: testBranch._id,
            date: '2026-01-08',
            days: 2,
            distance: 200, // Added
            estimatedKmPerDay: 100,
            driverRequired: true,
            rideType: 'rental',
            status: 'booked',
            totalPrice: 2000, // Added
            fareBreakdown: { totalAmount: 2000 } // Initial estimate
        };

        const booking = await Booking.create(bookingData);
        console.log(`✅ Booking created: ${booking._id}, Status: ${booking.status}`);

        // 3. Driver Acceptance
        booking.driverId = testDriverUser._id;
        booking.driverStatus = 'assigned';
        await booking.save();
        console.log(`✅ Driver accepted the ride. Status: ${booking.status}, DriverStatus: ${booking.driverStatus}`);

        // 4. Staff Pickup Confirmation
        const pickupTime = new Date();
        booking.actualPickupTime = pickupTime;
        booking.status = 'ongoing';
        booking.handledByStaffId = testStaff._id;
        await booking.save();
        await Vehicle.findByIdAndUpdate(testVehicle._id, { status: 'active', isAvailable: false });
        console.log(`✅ Staff confirmed pickup. Status: ${booking.status}, ActualPickupTime: ${booking.actualPickupTime}`);

        // 5. Staff Return Confirmation (2 days later - simulate)
        const returnTime = new Date(pickupTime.getTime() + (2 * 24 * 60 * 60 * 1000) + (2 * 60 * 60 * 1000)); // 2 days + 2 hours
        booking.actualReturnTime = returnTime;
        booking.status = 'completed';

        const finalPricing = pricingService.calculateRentalFare({
            days: booking.days,
            estimatedKmPerDay: booking.estimatedKmPerDay,
            carPriceDay: 0,
            perKmRate: 12,
            driverRequired: booking.driverRequired,
            pickupBranchId: booking.pickupBranch,
            returnBranchId: booking.returnBranch,
            actualPickupTime: booking.actualPickupTime,
            actualReturnTime: booking.actualReturnTime
        });

        booking.fareBreakdown = finalPricing;
        booking.totalPrice = finalPricing.totalAmount;
        await booking.save();
        await Vehicle.findByIdAndUpdate(testVehicle._id, { status: 'available', isAvailable: true });

        console.log(`✅ Staff confirmed return. Status: ${booking.status}, ActualReturnTime: ${booking.actualReturnTime}`);
        console.log("📊 Final Fare Breakdown:", JSON.stringify(finalPricing, null, 2));

        if (finalPricing.extraDayCharges > 0) {
            console.log(`🚀 Late Return Detected! Extra Charges: ${finalPricing.extraDayCharges}`);
        } else {
            console.log("✅ Returned on time.");
        }

        console.log("\n✨ Verification script completed successfully!");
        process.exit(0);
    } catch (err) {
        if (err.name === 'ValidationError') {
            console.error("❌ Mongoose Validation Error:");
            for (let field in err.errors) {
                console.error(`  - ${field}: ${err.errors[field].message}`);
            }
        } else {
            console.error("❌ Verification failed:", err);
        }
        process.exit(1);
    }
};

runTest();
