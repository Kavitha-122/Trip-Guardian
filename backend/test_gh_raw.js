import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GRAPHHOPPER_API_KEY;

const test = async () => {
    try {
        const address = "banglore city";
        const url = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(
            address + ", India"
        )}&limit=10&key=${API_KEY}`;
        console.log("Fetching:", url.replace(API_KEY, "SECRET"));

        const response = await fetch(url);
        const data = await response.json();

        if (data.hits) {
            console.log("Top result:", JSON.stringify(data.hits[0], null, 2));
        }
    } catch (e) {
        console.error("Test failed:", e);
    }
};

test();
