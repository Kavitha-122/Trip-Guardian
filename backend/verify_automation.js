import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';

dotenv.config();

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function verifyAutomation() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected to MongoDB');

        // Clean up any old test bookings
        await Booking.deleteMany({ customerName: 'Automation Test' });

        const now = Date.now();
        // Start time: 30 seconds from now
        // End time: 90 seconds from now
        const startTime = new Date(now + 30000);
        const endTime = new Date(now + 90000);

        const booking = await Booking.create({
            customerName: 'Automation Test',
            pickupLocation: 'Test Loc',
            dropoffLocation: 'Test Loc',
            rideType: 'rental',
            status: 'scheduled',
            rentalStartTime: startTime,
            rentalEndTime: endTime,
            fareBreakdown: { totalAmount: 100 }
        });

        console.log(`Created test booking: ${booking._id}`);
        console.log(`Scheduled Start: ${startTime.toISOString()}`);
        console.log(`Scheduled End: ${endTime.toISOString()}`);
        console.log(`Initial Status: ${booking.status}`);

        let currentStatus = booking.status;

        // Monitor for 2 minutes
        const maxChecks = 24; // 2 minutes / 5 seconds
        for (let i = 0; i < maxChecks; i++) {
            await sleep(5000);
            const updatedBooking = await Booking.findById(booking._id);

            if (updatedBooking.status !== currentStatus) {
                console.log(`[${new Date().toISOString()}] Status Changed: ${currentStatus} -> ${updatedBooking.status}`);
                currentStatus = updatedBooking.status;
            } else {
                process.stdout.write('.');
            }

            if (currentStatus === 'completed') {
                console.log('\nSUCCESS: Booking completed automatically.');
                break;
            }
        }

        if (currentStatus !== 'completed') {
            console.log('\nFAILED: Booking did not complete in time.');
        }

        // Cleanup
        await Booking.deleteOne({ _id: booking._id });
        console.log('Test booking cleaned up');

        await mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
    }
}

verifyAutomation();
