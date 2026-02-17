import express from 'express';
import Booking from '../models/Booking.js';
import Location from '../models/Location.js';
import { sendLocationSMS } from '../services/twilioService.js';

const router = express.Router();

/**
 * POST /api/sms/webhook
 * Twilio webhook endpoint for incoming SMS messages
 * When a user sends an SMS to the Twilio number, this endpoint:
 * 1. Identifies the booking by phone number
 * 2. Fetches the latest location
 * 3. Responds with a Google Maps link
 */
router.post('/webhook', async (req, res) => {
    try {
        const { From, Body } = req.body;

        console.log(`[SMS Webhook] Received SMS from ${From}: ${Body}`);

        // Normalize phone number for lookup
        let normalizedPhone = From.replace(/[\\s\\-\\(\\)]/g, '');
        if (normalizedPhone.startsWith('+91')) {
            normalizedPhone = normalizedPhone.substring(3);
        } else if (normalizedPhone.startsWith('+')) {
            normalizedPhone = normalizedPhone.substring(1);
        }

        // Find active booking for this phone number
        const booking = await Booking.findOne({
            customerPhone: { $regex: normalizedPhone, $options: 'i' },
            status: { $in: ['scheduled', 'ongoing'] }
        }).sort({ createdAt: -1 });

        if (!booking) {
            console.log(`[SMS Webhook] No active booking found for ${From}`);
            // Send TwiML response
            const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Message>Trip Guardian: No active booking found for your number. Please contact support if you need assistance.</Message>
</Response>`;
            return res.type('text/xml').send(twiml);
        }

        // Fetch latest location
        const location = await Location.findOne({ bookingId: booking._id })
            .sort({ timestamp: -1 })
            .limit(1);

        if (!location) {
            console.log(`[SMS Webhook] No location data for booking ${booking._id}`);
            const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Message>Trip Guardian: Your trip is scheduled but location tracking hasn't started yet. Booking ID: ${booking._id}</Message>
</Response>`;
            return res.type('text/xml').send(twiml);
        }

        // Generate location message
        const { lat, lng } = location.coordinates;
        const mapLink = `https://www.google.com/maps?q=${lat},${lng}`;
        const timestamp = new Date(location.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

        const responseMessage = `Trip Guardian - Live Location\\n\\nBooking: ${booking._id}\\nUpdated: ${timestamp}\\n\\nView: ${mapLink}`;

        console.log(`[SMS Webhook] Sending location to ${From}`);

        // Send TwiML response
        const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Message>${responseMessage}</Message>
</Response>`;

        res.type('text/xml').send(twiml);
    } catch (error) {
        console.error('[SMS Webhook] Error:', error);
        const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Message>Trip Guardian: Error processing your request. Please try again later.</Message>
</Response>`;
        res.type('text/xml').send(twiml);
    }
});

/**
 * POST /api/sms/send-location
 * Manual endpoint to send location SMS to a customer
 * Used by admin or automated systems
 */
router.post('/send-location', async (req, res) => {
    try {
        const { bookingId, phoneNumber } = req.body;

        if (!bookingId || !phoneNumber) {
            return res.status(400).json({ message: 'Missing bookingId or phoneNumber' });
        }

        // Fetch booking
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Fetch latest location
        const location = await Location.findOne({ bookingId: booking._id })
            .sort({ timestamp: -1 })
            .limit(1);

        // Send SMS
        const result = await sendLocationSMS(phoneNumber, bookingId, location);

        if (result.sid) {
            res.json({ success: true, messageSid: result.sid });
        } else {
            res.status(500).json({ success: false, error: result.error });
        }
    } catch (error) {
        console.error('[Send Location SMS] Error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;
