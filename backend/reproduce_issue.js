const reproduce = async () => {
    const url = 'http://localhost:5001/api/rides/calculate-fare';
    const body = {
        pickupLocation: "Bangalore",
        dropLocation: "Mysore",
        rideType: "economy"
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        console.log("Response:", JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("Error:", e.message);
    }
};

reproduce();
