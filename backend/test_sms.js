import { sendSMS } from './services/twilioService.js';
import dotenv from 'dotenv';

dotenv.config();

const testSMS = async () => {
    const to = process.argv[2];
    if (!to) {
        console.log('Usage: node test_sms.js <phone_number>');
        process.exit(1);
    }

    console.log(`Attempting to send SMS to ${to}...`);
    console.log(`From: ${process.env.TWILIO_PHONE_NUMBER}`);

    const result = await sendSMS(to, "Test message from Trip Guardian Debugger");

    if (result && result.sid) {
        console.log('SUCCESS: SMS queued/sent!', result.sid);
    } else {
        console.error('FAILURE:', result);
    }
};

testSMS();
