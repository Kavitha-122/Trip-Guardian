import { sendBookingConfirmationSMS } from '../services/twilioService.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const testBookingSMS = async () => {
    const to = process.argv[2] || '+918296715694';

    console.log(`[Test] Testing booking confirmation SMS for: ${to}`);

    const mockBookingData = {
        bookingId: 'TEST-BOOKING-12345',
        customerName: 'Test User',
        vehicleName: 'Toyota Innova (Test)',
        pickupDate: '2026-01-08',
        pickupTime: '10:00 AM',
        rideType: 'rental'
    };

    const result = await sendBookingConfirmationSMS(to, mockBookingData);

    if (result && result.sid) {
        console.log('✅ SUCCESS: SMS integration works! SID:', result.sid);
    } else {
        console.log('❌ FAILURE: Twilio returned an error (likely expected if unverified):', result.error);
    }
};

testBookingSMS();
