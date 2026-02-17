import axios from 'axios';

// Replace with a valid token from logs
const TOKEN = process.argv[2];
const API_URL = 'http://localhost:5001/api/locations';

if (!TOKEN) {
    console.error('Please provide a token as argument');
    process.exit(1);
}

const testLocationFlow = async () => {
    try {
        console.log(`Testing with token: ${TOKEN}`);

        // 1. Send Update
        console.log('Sending location update...');
        await axios.post(`${API_URL}/update`, {
            token: TOKEN,
            lat: 12.9716,
            lng: 77.5946,
            speed: 25,
            heading: 90
        });
        console.log('Update sent successfully.');

        // 2. Check Admin Endpoint
        console.log('Checking active trips...');
        const res = await axios.get(`${API_URL}/active`);
        console.log(`Active trips count: ${res.data.length}`);

        if (res.data.length > 0) {
            console.log('First trip location:', res.data[0].location);
        } else {
            console.log('No active trips found in response!');
        }

    } catch (error) {
        if (error.response) {
            console.error('API Error:', error.response.status, error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
};

testLocationFlow();
