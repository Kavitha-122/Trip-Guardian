/**
 * GraphHopper Distance Service
 * Uses GraphHopper Geocoding + Routing APIs
 * Node.js 18+ (native fetch)
 */

/**
 * Convert an address into latitude & longitude
 * @param {string} address
 * @returns {Promise<{lat:number,lng:number}>}
 */
const geocodeAddress = async (address) => {
    const API_KEY = process.env.GRAPHHOPPER_API_KEY;
    if (!API_KEY) {
        throw new Error("GRAPHHOPPER_API_KEY is missing in .env");
    }

    const performQuery = async (query) => {
        const url = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(
            query + ", India"
        )}&limit=10&key=${API_KEY}`;
        const resp = await fetch(url);
        return await resp.json();
    };

    // Stage 1: Initial query
    let data = await performQuery(address);

    // Stage 2: Fallback if no high-quality city/town match found for misspelled inputs
    const isCityResult = (hit) =>
        hit.osm_value === 'city' ||
        hit.osm_value === 'town' ||
        hit.city === hit.name ||
        hit.point_type === 'city' ||
        hit.osm_key === 'place';

    let prioritizedHit = data.hits?.find(isCityResult);

    // If no city found and input is short, try adding " city" suffix
    if (!prioritizedHit && address.length < 20 && !address.toLowerCase().includes('city')) {
        const fallbackData = await performQuery(`${address} city`);
        if (fallbackData.hits && fallbackData.hits.length > 0) {
            prioritizedHit = fallbackData.hits.find(isCityResult) || fallbackData.hits[0];
        }
    }

    // Fallback to top result if still nothing prioritized
    prioritizedHit = prioritizedHit || (data.hits && data.hits[0]);

    if (prioritizedHit) {
        return {
            lat: prioritizedHit.point.lat,
            lng: prioritizedHit.point.lng,
        };
    }

    throw new Error(`Location not found: ${address}`);
};

/**
 * Get driving distance between pickup & drop locations (in KM)
 * @param {string} pickup
 * @param {string} drop
 * @returns {Promise<number>}
 */
export const getDrivingDistanceKm = async (pickup, drop) => {
    const API_KEY = process.env.GRAPHHOPPER_API_KEY;
    if (!API_KEY) {
        throw new Error("GRAPHHOPPER_API_KEY is missing in .env");
    }

    try {
        // 1. Convert addresses to coordinates
        const [pickupCoords, dropCoords] = await Promise.all([
            geocodeAddress(pickup),
            geocodeAddress(drop),
        ]);

        // 2. Fetch route distance
        const routeUrl = `https://graphhopper.com/api/1/route?point=${pickupCoords.lat},${pickupCoords.lng}&point=${dropCoords.lat},${dropCoords.lng}&vehicle=car&locale=en&calc_points=false&key=${API_KEY}`;

        const response = await fetch(routeUrl);
        const data = await response.json();

        if (data.paths && data.paths.length > 0) {
            const distanceMeters = data.paths[0].distance;
            const distanceKm = distanceMeters / 1000;
            return Number(distanceKm.toFixed(1));
        }

        throw new Error("No route found between locations");

    } catch (error) {
        console.error("[GraphHopper Service Error]", error.message);
        throw new Error("Could not calculate distance. Please verify locations.");
    }
};
