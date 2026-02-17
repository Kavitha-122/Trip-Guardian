import axios from 'axios';

const API_KEY = "3e61b523-4b6a-4176-858d-55744a216310";

async function test() {
    console.log("Testing GraphHopper Direct...");
    console.log("Key:", API_KEY);

    try {
        const address = "Koramangala, Bangalore";
        console.log(`Geocoding ${address}...`);
        const geoUrl = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(address)}&limit=1&key=${API_KEY}`;
        const geoRes = await axios.get(geoUrl);
        console.log("Geocode Result:", JSON.stringify(geoRes.data, null, 2));

        if (geoRes.data.hits && geoRes.data.hits.length > 0) {
            const point = geoRes.data.hits[0].point;
            console.log("Coordinates:", point);
        } else {
            console.log("No hits found.");
        }
    } catch (error) {
        console.error("Error:", error.response?.data || error.message);
    }
}

test();
