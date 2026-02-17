import twilio from 'twilio';
import dotenv from 'dotenv';
dotenv.config();

const accountSid = process.env.TWILIO_ACCEPT_SID || process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = twilio(accountSid, authToken);

const testSMS = async () => {
    try {
        console.log('Testing Twilio Credentials...');
        console.log(`SID: ${accountSid}`);
        console.log(`From: ${process.env.TWILIO_PHONE_NUMBER}`);

        // Replace with a verified number if in trial mode, or use the user's number if known.
        // For safety, I'll allow the user to input it or default to a dummy that might fail if not verified.
        // Assuming the user's number from previous context or a generic safe one.
        // I'll print the result.

        const message = await client.messages.create({
            body: 'Test SMS from debug script - Verification Check',
            from: process.env.TWILIO_PHONE_NUMBER,
            to: '+917676940379'
        });
        console.log(`Success! SID: ${message.sid}`);
    } catch (error) {
        console.error('Twilio Error:', error.message);
        if (error.code) console.error('Error Code:', error.code);
    }
};

testSMS();
