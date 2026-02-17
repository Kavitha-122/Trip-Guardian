import mongoose from 'mongoose';
import DriverActivity from './models/DriverActivity.js';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';

dotenv.config();

const backfillDriverActivity = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/cab-rental');

        // Find bookings that are assigned but might not have associated DriverActivity
        const assignedBookings = await Booking.find({ driverStatus: 'assigned', driverId: { $exists: true } });

        console.log(`Found ${assignedBookings.length} assigned bookings. Checking for missing activities...`);

        let createdCount = 0;
        for (const booking of assignedBookings) {
            const existingActivity = await DriverActivity.findOne({
                bookingId: booking._id,
                actionType: 'RIDE_ACCEPTED'
            });

            if (!existingActivity) {
                await DriverActivity.create({
                    driverId: booking.driverId,
                    actionType: 'RIDE_ACCEPTED',
                    bookingId: booking._id,
                    description: `Backfilled: Driver accepted ride for booking ${booking._id}`,
                    timestamp: booking.updatedAt // Use booking update time as proxy
                });
                createdCount++;
                console.log(`Created activity for booking ${booking._id}`);
            }
        }

        console.log(`Backfill complete. Created ${createdCount} new records.`);
        process.exit(0);
    } catch (err) {
        console.error('Error during backfill:', err);
        process.exit(1);
    }
};

backfillDriverActivity();
