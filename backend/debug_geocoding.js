import dotenv from 'dotenv';
import { getDrivingDistanceKm } from './services/graphHopperService.js';

dotenv.config();

const testGeocoding = async () => {
    try {
        console.log("Testing specific addresses...");
        const dist = await getDrivingDistanceKm("Bangalore", "Mysore");
        console.log(`Distance: ${dist} km`);
    } catch (error) {
        console.error("Error:", error.message);
    }
};

testGeocoding();
