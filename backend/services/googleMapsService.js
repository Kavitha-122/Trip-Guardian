import dotenv from 'dotenv';
dotenv.config();

/**
 * Get driving distance using Google Maps Distance Matrix API
 * @param {string} pickup 
 * @param {string} drop 
 * @returns {Promise<number>} Distance in km
 */
export const getGoogleMapsDistance = async (pickup, drop) => {
    const API_KEY = process.env.GOOGLE_MAPS_API_KEY;

    // Check for missing or placeholder key
    if (!API_KEY || API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
        throw new Error("Google Maps API key is not configured. Please check your .env file.");
    }

    // Append context as requested by user
    const pickupFull = `${pickup}, Chennai, Tamil Nadu, India`;
    const dropFull = `${drop}, Chennai, Tamil Nadu, India`;

    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${encodeURIComponent(pickupFull)}&destinations=${encodeURIComponent(dropFull)}&key=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.status !== "OK") {
            throw new Error(`Google Maps API Error: ${data.status}`);
        }

        if (!data.rows[0] || !data.rows[0].elements[0] || data.rows[0].elements[0].status !== "OK") {
            throw new Error("Unable to calculate distance between these locations.");
        }

        const distanceMeters = data.rows[0].elements[0].distance.value;
        const distanceKm = distanceMeters / 1000;

        // Sanity Check
        if (distanceKm > 300) {
            throw new Error("Distance too far (>300km). Please check locations.");
        }

        return Number(distanceKm.toFixed(1));

    } catch (error) {
        console.error('[Google Maps Service]', error.message);
        throw error;
    }
};
