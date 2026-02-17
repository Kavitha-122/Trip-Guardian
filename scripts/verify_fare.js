const axios = require('axios');

async function testFareCalculation() {
    try {
        const response = await axios.post('http://localhost:5000/api/calculate-fare', {
            pickupLocation: 'New York',
            dropLocation: 'Philadelphia',
            durationDays: 2,
            chauffeur: true
        });

        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(response.data, null, 2));
    } catch (error) {
        if (error.response) {
            console.error('Error Status:', error.response.status);
            console.error('Error Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testFareCalculation();
