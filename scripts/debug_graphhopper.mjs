import fetch from 'node-fetch';

const API_KEY = "3e61b523-4b6a-4176-858d-55744a216310";

async function test() {
    console.log("Testing GraphHopper Direct (fetch)...");
    console.log("Key:", API_KEY);

    try {
        const address = "Koramangala, Bangalore";
        console.log(`Geocoding ${address}...`);
        const geoUrl = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(address)}&limit=1&key=${API_KEY}`;

        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        console.log("Geocode Status:", geoRes.status);
        console.log("Geocode Result:", JSON.stringify(geoData, null, 2));

        if (geoData.hits && geoData.hits.length > 0) {
            const point = geoData.hits[0].point;
            console.log("Coordinates:", point);
        } else {
            console.log("No hits found.");
        }
    } catch (error) {
        console.error("Error:", error.message);
    }
}

test();
