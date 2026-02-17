import axios from 'axios';

// Token from the logs (last one created)
const TOKEN = 'ebc74518493cebd22a4943e4d81a8be44b7d2bfb';
const API_URL = 'http://localhost:5001/api/locations';

const startSimulation = async () => {
    console.log(`Starting simulation for token: ${TOKEN}`);

    let lat = 12.9716;
    let lng = 77.5946;

    setInterval(async () => {
        // Move slightly
        lat += 0.0001;
        lng += 0.0001;

        try {
            await axios.post(`${API_URL}/update`, {
                token: TOKEN,
                lat,
                lng,
                speed: 30 + Math.random() * 10,
                heading: 45
            });
            console.log(`Updated location to: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        } catch (err) {
            console.error('Update failed:', err.message);
        }
    }, 3000); // Every 3 seconds
};

startSimulation();
