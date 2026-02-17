import Booking from '../models/Booking.js';
import Driver from '../models/Driver.js';
import Vehicle from '../models/Vehicle.js';
import { sendLocationSMS } from './twilioService.js';

export const initTripAutomation = () => {
    console.log('[Trip Automation] Service started (Interval: 1 minute)');

    setInterval(async () => {
        try {
            const now = new Date();
            console.log(`[Trip Automation] Pulse at ${now.toISOString()}`);

            // 1. START TRIPS
            // Find 'scheduled' bookings where rentalStartTime <= now
            const tripsToStart = await Booking.find({
                status: 'scheduled',
                rentalStartTime: { $lte: now }
            });

            for (const booking of tripsToStart) {
                console.log(`[Trip Automation] Reminder: Trip ${booking._id} for customer ${booking.customerName} is scheduled to start now.`);
                // booking.status = 'ongoing'; // Disabled: Wait for Staff Handover (confirmPickup)
                // await booking.save();

                // Send Trip Start SMS with Live Location Link
                if (booking.customerPhone) {
                    console.log(`[Trip Automation] Sending start SMS to ${booking.customerPhone}`);
                    try {
                        const result = await sendLocationSMS(booking.customerPhone, booking._id.toString(), null);
                        if (result && result.sid) {
                            console.log(`[Trip Automation] ✅ SMS sent successfully! SID: ${result.sid}`);
                        } else {
                            console.warn(`[Trip Automation] ⚠️ SMS failed to send:`, result.error || 'Unknown error');
                        }
                    } catch (smsError) {
                        console.error(`[Trip Automation] ❌ Error in sendLocationSMS:`, smsError);
                    }
                } else {
                    console.log(`[Trip Automation] No phone number for booking ${booking._id}, skipping SMS.`);
                }

                if (booking.driver) {
                    console.log(`[Trip Automation] Updating driver ${booking.driver} to assigned`);
                    await Driver.findByIdAndUpdate(booking.driver, {
                        status: 'assigned',
                        isAvailable: false
                    });
                }

                if (booking.vehicle) {
                    console.log(`[Trip Automation] Updating vehicle ${booking.vehicle} to assigned`);
                    await Vehicle.findByIdAndUpdate(booking.vehicle, {
                        status: 'assigned',
                        isAvailable: false
                    });
                }
            }

            // 2. END TRIPS
            // Find 'ongoing' bookings where rentalEndTime <= now
            const tripsToEnd = await Booking.find({
                status: 'ongoing',
                rentalEndTime: { $lte: now }
            });

            for (const booking of tripsToEnd) {
                console.log(`[Trip Automation] Notification: Trip ${booking._id} scheduled end time has passed.`);
                // booking.status = 'completed'; // Disabled: Wait for Staff Return (confirmReturn)
                // await booking.save();

                if (booking.driver) {
                    // Only activate if NOT manually suspended (inactive)
                    const driver = await Driver.findById(booking.driver);
                    if (driver && driver.status !== 'inactive') {
                        driver.status = 'active';
                        driver.isAvailable = true;
                        await driver.save();
                    }
                }

                if (booking.vehicle) {
                    const vehicle = await Vehicle.findById(booking.vehicle);
                    if (vehicle && vehicle.status !== 'inactive') {
                        vehicle.status = 'active';
                        vehicle.isAvailable = true;
                        await vehicle.save();
                    }
                }
            }

        } catch (error) {
            console.error('[Trip Automation] Error:', error);
        }
    }, 60000); // 1 minute
};
