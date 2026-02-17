import fetch from 'node-fetch';

async function testApi() {
    try {
        const response = await fetch('http://localhost:5001/api/vehicles');
        const data = await response.json();
        console.log('API Status:', response.status);
        console.log('Data:', JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
}

testApi();
