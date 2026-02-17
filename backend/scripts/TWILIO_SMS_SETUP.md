# Twilio SMS Location Tracking - Setup Guide

## Overview

This integration allows users to request live location updates of their ongoing trips via SMS. When a customer sends an SMS to your Twilio phone number, the system automatically responds with a Google Maps link showing the current location of their trip.

## Features

- **Automatic Location Responses**: Customers text your Twilio number and receive instant location updates
- **Google Maps Integration**: Location links open directly in Google Maps
- **Phone Number Matching**: System automatically identifies bookings by customer phone number
- **Manual SMS Sending**: Admin can manually send location updates via API or script
- **Test Scripts**: Comprehensive testing utilities included

## Setup Instructions

### 1. Get Twilio Credentials

1. Sign up for a Twilio account at [https://www.twilio.com](https://www.twilio.com)
2. Get a Twilio phone number (with SMS capabilities)
3. Find your Account SID and Auth Token in the Twilio Console

### 2. Configure Environment Variables

Edit `backend/.env` and add your Twilio credentials:

\`\`\`env
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=your_twilio_phone_number_here
\`\`\`

### 3. Configure Twilio Webhook

1. Go to your Twilio Console → Phone Numbers → Manage → Active Numbers
2. Click on your phone number
3. Scroll to "Messaging Configuration"
4. Under "A MESSAGE COMES IN", set:
   - **Webhook URL**: `https://your-domain.com/api/sms/webhook`
   - **HTTP Method**: POST

## Twilio Trial Account Limitations

> [!IMPORTANT]
> **If you are using a Twilio Trial Account**, you can ONLY send SMS to phone numbers that you have explicitly **verified** in your Twilio Console.
> 
> **How to verify a number:**
> 1. Log in to [Twilio Console](https://www.twilio.com/console)
> 2. Go to **Phone Numbers** → **Manage** → **Verified Caller IDs**
> 3. Click **Add a new number**
> 4. Verify the recipient's phone number via code or call
>
> If you try to send an SMS to an unverified number (the number booked in the cab), Twilio will return an error: `"Trial accounts cannot send messages to unverified numbers"`.

**For Local Testing with ngrok:**
```bash
# Install ngrok if you haven't already
npm install -g ngrok

# Start ngrok tunnel to your backend port (default 5001)
ngrok http 5001

# Use the ngrok URL in Twilio webhook
# Example: https://abc123.ngrok.io/api/sms/webhook
\`\`\`

### 4. Restart Server

The server will automatically load the new routes and Twilio configuration.

## Usage

### Customer Usage

1. Customer books a trip and provides their phone number
2. Trip starts and location tracking begins
3. Customer sends **any SMS** to your Twilio number
4. System responds with:
   - Booking ID
   - Last updated timestamp
   - Google Maps link to current location

**Example SMS Response:**
\`\`\`
Trip Guardian - Live Location

Booking: 507f1f77bcf86cd799439011
Updated: 1/7/2026, 12:30:45 PM

View: https://www.google.com/maps?q=12.9716,77.5946
\`\`\`

### Admin Manual SMS Sending

**Via API:**
\`\`\`bash
curl -X POST http://localhost:5001/api/sms/send-location \\
  -H "Content-Type: application/json" \\
  -d '{
    "bookingId": "507f1f77bcf86cd799439011",
    "phoneNumber": "+919876543210"
  }'
\`\`\`

**Via Script:**
\`\`\`bash
cd backend
node scripts/send_location_sms.js +919876543210 507f1f77bcf86cd799439011
\`\`\`

## Testing Scripts

### 1. Test SMS Sending

Send a test SMS to verify Twilio credentials:

\`\`\`bash
cd backend
node test_sms.js +919876543210
\`\`\`

### 2. Create Test Location Data

Create test location data for a booking:

\`\`\`bash
cd backend
node scripts/create_test_location.js <booking_id> <lat> <lng>

# Example (Bangalore coordinates):
node scripts/create_test_location.js 507f1f77bcf86cd799439011 12.9716 77.5946
\`\`\`

### 3. Send Location SMS

Send location SMS for a specific booking:

\`\`\`bash
cd backend
node scripts/send_location_sms.js <phone_number> <booking_id>

# Example:
node scripts/send_location_sms.js +919876543210 507f1f77bcf86cd799439011
\`\`\`

### 4. Simulate Incoming SMS Webhook

Test the webhook endpoint locally:

\`\`\`bash
cd backend
node scripts/simulate_incoming_sms.js <from_phone_number> [message]

# Example:
node scripts/simulate_incoming_sms.js +919876543210
node scripts/simulate_incoming_sms.js +919876543210 "Where is my cab?"
\`\`\`

## API Endpoints

### POST /api/sms/webhook

**Twilio Webhook Endpoint** - Receives incoming SMS from customers

**Request Body (from Twilio):**
\`\`\`json
{
  "From": "+919876543210",
  "To": "+911234567890",
  "Body": "LOCATION",
  "MessageSid": "SM..."
}
\`\`\`

**Response:** TwiML XML with location message

---

### POST /api/sms/send-location

**Manual Location SMS Endpoint** - Send location SMS programmatically

**Request Body:**
\`\`\`json
{
  "bookingId": "507f1f77bcf86cd799439011",
  "phoneNumber": "+919876543210"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "messageSid": "SM..."
}
\`\`\`

## Troubleshooting

### SMS Not Sending

1. Verify Twilio credentials in `.env`
2. Check Twilio account balance
3. Verify phone number format (must include country code)
4. Check server logs for error messages

### Webhook Not Working

1. Verify webhook URL is publicly accessible (use ngrok for local testing)
2. Check Twilio webhook configuration
3. Verify server is running and accessible
4. Check server logs for incoming webhook requests

### No Location Data

1. Verify booking exists and has status "scheduled" or "ongoing"
2. Check if location data has been posted to `/api/locations/update`
3. Use `create_test_location.js` script to add test data

### Phone Number Not Matching

1. Ensure customer phone number in booking matches the SMS sender
2. Phone number matching is flexible (handles +91 prefix variations)
3. Check server logs for phone number normalization

## File Structure

\`\`\`
backend/
├── routes/
│   └── smsRoutes.js              # SMS webhook and manual send endpoints
├── services/
│   └── twilioService.js          # Twilio SMS functions
├── scripts/
│   ├── send_location_sms.js      # Manual SMS sending script
│   ├── simulate_incoming_sms.js  # Webhook testing script
│   └── create_test_location.js   # Test data creation script
└── test_sms.js                   # Basic SMS test
\`\`\`

## Security Considerations

- **Webhook Validation**: Consider adding Twilio signature validation in production
- **Rate Limiting**: Implement rate limiting on webhook endpoint to prevent abuse
- **Phone Number Privacy**: Location data is only sent to registered customer phone numbers
- **Token Expiry**: Tracking tokens have expiry times for security

## Next Steps

1. Add Twilio signature validation for webhook security
2. Implement rate limiting on SMS endpoints
3. Add SMS delivery status tracking
4. Create admin dashboard for SMS history
5. Add support for multiple languages in SMS responses
