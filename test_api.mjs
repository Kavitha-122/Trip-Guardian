import fetch from 'node-fetch';

const testFareCalculation = async () => {
    try {
        const response = await fetch('http://localhost:5000/api/rides/calculate-fare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                pickupLocation: 'Connaught Place, New Delhi',
                dropLocation: 'Indira Gandhi International Airport, New Delhi',
                rideType: 'economy'
            })
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Data:', JSON.stringify(data, null, 2));

    } catch (error) {
        console.error('Error:', error);
    }
};

testFareCalculation();
