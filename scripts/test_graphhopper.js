
const testGraphHopper = async () => {
    const fetch = (await import('node-fetch')).default;

    const payload = {
        pickupLocation: "Bengaluru, Karnataka",
        dropLocation: "Mysore, Karnataka",
        durationDays: 1,
        chauffeur: false
    };

    console.log("Testing GraphHopper Integration via Fare API...\n");
    console.log("Request:", payload);

    try {
        const response = await fetch('http://127.0.0.1:5000/api/calculate-fare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const text = await response.text();
        console.log("\nResponse Status:", response.status);
        try {
            const data = JSON.parse(text);
            console.log("Response Data:", JSON.stringify(data, null, 2));

            if (data.googleDistanceKm) {
                console.log("\nPASS: Distance calculated successfully:", data.googleDistanceKm, "km");
            } else {
                console.log("\nFAIL: No distance returned.");
            }
        } catch (e) {
            console.error("Failed to parse JSON:", e.message);
            console.log("Raw Response:", text);
        }

    } catch (e) {
        console.error("\nFAIL: Request Error:", e.message);
    }
};

testGraphHopper();
