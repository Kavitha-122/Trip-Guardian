import cron from 'node-cron';
import Booking from '../models/Booking.js';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const logFile = path.join(process.cwd(), 'scheduler.log');

const log = (msg) => {
    const timestamp = new Date().toISOString();
    const logMsg = `[${timestamp}] ${msg}\n`;
    console.log(msg);
    fs.appendFileSync(logFile, logMsg);
};

export const initScheduler = () => {
    // Run every minute
    cron.schedule('* * * * *', async () => {
        log('Running scheduler to check for scheduled trips...');
        try {
            const now = new Date();
            const bookings = await Booking.find({ status: 'scheduled' });
            log(`Found ${bookings.length} scheduled bookings.`);

            for (const booking of bookings) {
                if (!booking.date || !booking.time) {
                    continue;
                }

                const bookingDateTimeStr = `${booking.date}T${booking.time}:00`;
                const bookingTime = new Date(bookingDateTimeStr);

                if (isNaN(bookingTime.getTime())) {
                    log(`Invalid date format for booking ${booking._id}:Str=${bookingDateTimeStr}`);
                    continue;
                }

                log(`Checking booking ${booking._id}: Time=${bookingTime.toISOString()}, Now=${now.toISOString()}`);

                // If booking time is passed or is now
                if (bookingTime <= now) {
                    log(`Triggering tracking for booking ${booking._id}`);

                    // 1. Generate Token
                    const token = crypto.randomBytes(20).toString('hex');

                    // 2. Update Booking
                    booking.trackingToken = token;
                    booking.trackingTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
                    // booking.status = 'ongoing'; // Disabled: Handled via Staff confirmPickup

                    await booking.save();
                    log(`Booking ${booking._id} token generated. Waiting for staff handover.`);

                    // No SMS sent. Token awaits usage via Frontend or App.
                } else {
                    log(`Booking ${booking._id} is in the future.`);
                }
            }
        } catch (error) {
            log(`Scheduler error: ${error.message}`);
        }
    });
};
