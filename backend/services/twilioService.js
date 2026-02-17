import twilio from 'twilio';
import dotenv from 'dotenv';
dotenv.config();

const accountSid = process.env.TWILIO_ACCEPT_SID || process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

export const sendSMS = async (to, body) => {
    try {
        console.log(`[twilioService] Initial 'to' number: '${to}'`);

        // 1. Remove all spaces/dashes/parentheses
        let cleanTo = to.replace(/[\s\-\(\)]/g, '');

        // 2. Handle leading zeros (common in some regions like India)
        if (cleanTo.startsWith('0') && cleanTo.length === 11) {
            cleanTo = cleanTo.substring(1); // Remove leading zero
        }

        // 3. Add country code if missing
        if (!cleanTo.startsWith('+')) {
            if (cleanTo.length === 10) {
                cleanTo = `+91${cleanTo}`; // Default to India if 10 digits
            } else if (cleanTo.length > 10) {
                cleanTo = `+${cleanTo}`;
            }
        }

        console.log(`[twilioService] Cleaned 'to' number: '${cleanTo}'`);
        console.log(`[twilioService] Using Twilio Phone: ${process.env.TWILIO_PHONE_NUMBER}`);

        const message = await client.messages.create({
            body: body,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: cleanTo
        });

        console.log(`[twilioService] SUCCESS: SMS sent to ${cleanTo}, SID: ${message.sid}`);
        return message;
    } catch (error) {
        console.error(`[twilioService] FAILURE: Error sending SMS to ${to}:`, error.message);
        if (error.code === 21608) {
            console.error(`[twilioService] CRITICAL: Twilio Trial Account Limitation. You attempted to send an SMS to an unverified number (${to}). In Trial mode, you can ONLY send SMS to numbers verified in your Twilio Console.`);
        }
        if (error.code) console.error(`[twilioService] Error Code: ${error.code}`);
        if (error.moreInfo) console.error(`[twilioService] More Info: ${error.moreInfo}`);
        return { success: false, error: error.message || error };
    }
};

/**
 * Generate a Google Maps link from coordinates
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {string} Google Maps URL
 */
export const generateLocationLink = (lat, lng) => {
    return `https://www.google.com/maps?q=${lat},${lng}`;
};

/**
 * Send booking confirmation SMS
 * @param {string} to - Phone number to send to
 * @param {object} bookingData - Booking details
 * @returns {Promise} Twilio message response
 */
export const sendBookingConfirmationSMS = async (to, bookingData) => {
    try {
        const { bookingId, customerName, vehicleName, pickupDate, pickupTime, rideType, trackingToken } = bookingData;

        let message = `Hello ${customerName || 'Customer'},\n\nYour ${rideType || 'cab'} booking is confirmed!\n\nBooking ID: ${bookingId}\n`;

        if (vehicleName) message += `Vehicle: ${vehicleName}\n`;
        if (pickupDate) message += `Date: ${pickupDate}\n`;
        if (pickupTime) message += `Time: ${pickupTime}\n`;

        if (trackingToken) {
            const trackingLink = `https://ai-cab-tracking.web.app/track/${bookingId}?token=${trackingToken}`;
            message += `\nTrack your ride: ${trackingLink}\n`;
            message += `(Please enable GPS when tracking)\n`;
        }

        message += `\nThank you for choosing Trip Guardian AI!`;

        return await sendSMS(to, message);
    } catch (error) {
        console.error(`[twilioService] Error sending booking confirmation SMS:`, error);
        return { success: false, error: error.message || error };
    }
};

/**
 * Send location SMS with Google Maps link
 * @param {string} to - Phone number to send to
 * @param {string} bookingId - Booking ID for reference
 * @param {object} location - Location object with coordinates
 * @returns {Promise} Twilio message response
 */
export const sendLocationSMS = async (to, bookingId, location) => {
    try {
        if (!location || !location.coordinates) {
            return await sendSMS(to, `Trip Guardian: No location data available for booking ${bookingId}.`);
        }

        const { lat, lng } = location.coordinates;
        const mapLink = generateLocationLink(lat, lng);
        const timestamp = location.timestamp ? new Date(location.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Unknown';

        const message = `Trip Guardian - Live Location Update\n\nBooking ID: ${bookingId}\nLast Updated: ${timestamp}\n\nView Location: ${mapLink}`;

        return await sendSMS(to, message);
    } catch (error) {
        console.error(`Error sending location SMS:`, error);
        return { success: false, error: error.message || error };
    }
};
