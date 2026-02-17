
const testPricing = async () => {
    const fetch = (await import('node-fetch')).default;

    const scenarios = [
        {
            name: "Low Demand (Indiranagar)",
            payload: { zoneId: "indiranagar", distanceKm: 10, isRaining: false }
        },
        {
            name: "High Demand (MG Road)",
            payload: { zoneId: "mg_road", distanceKm: 10, isRaining: true }
        }
    ];

    console.log("Testing Dynamic Pricing API...\n");

    for (const s of scenarios) {
        try {
            const response = await fetch('http://127.0.0.1:5000/api/bookings/estimate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(s.payload)
            });
            const data = await response.json();
            console.log(`--- ${s.name} ---`);
            console.log("Request:", s.payload);
            console.log("Response:", JSON.stringify(data, null, 2));
            console.log("\n");
        } catch (e) {
            console.error(`Error in ${s.name}:`, e.message);
        }
    }
};

testPricing();
