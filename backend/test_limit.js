import dotenv from 'dotenv';
dotenv.config();

const checkLimit = async () => {
    const API_KEY = process.env.GRAPHHOPPER_API_KEY;
    console.log("Testing API Key:", API_KEY);

    // Simple geocode request which is cheap
    const url = `https://graphhopper.com/api/1/geocode?q=London&limit=1&key=${API_KEY}`;

    try {
        const response = await fetch(url);
        console.log("Status:", response.status);
        console.log("Headers:", response.headers.get('content-type'));

        const data = await response.json();

        if (response.status !== 200) {
            console.error("API Error Response:", JSON.stringify(data, null, 2));
        } else {
            console.log("API Success. Credits likely available.");
            console.log("Sample Data:", data.hits ? data.hits.length : data);

            // Check headers for rate limit info if available (GraphHopper sends X-RateLimit-*)
            console.log("RateLimit-Limit:", response.headers.get('X-RateLimit-Limit'));
            console.log("RateLimit-Remaining:", response.headers.get('X-RateLimit-Remaining'));
        }
    } catch (error) {
        console.error("Fetch error:", error.message);
    }
};

checkLimit();
