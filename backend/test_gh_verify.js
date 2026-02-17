import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GRAPHHOPPER_API_KEY;

const geocode = async (address) => {
    const performQuery = async (query) => {
        const url = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(
            query + ", India"
        )}&limit=10&key=${API_KEY}`;
        const resp = await fetch(url);
        return await resp.json();
    };

    let data = await performQuery(address);
    const isCity = (h) => h.osm_value === 'city' || h.osm_value === 'town' || h.city === h.name || h.point_type === 'city' || h.osm_key === 'place';

    let hit = data.hits?.find(isCity);
    if (!hit && address.length < 20 && !address.toLowerCase().includes('city')) {
        console.log(`No city found for "${address}", trying fallback...`);
        const fallback = await performQuery(`${address} city`);
        hit = fallback.hits?.find(isCity) || fallback.hits?.[0];
    }

    return hit || data.hits?.[0];
};

const test = async () => {
    console.log("Verifying banglore to mysore fix...");
    const p1 = await geocode("banglore");
    const p2 = await geocode("mysore");

    console.log("banglore resolved to:", p1?.name, p1?.city, p1?.state, p1?.point);
    console.log("mysore resolved to:", p2?.name, p2?.city, p2?.state, p2?.point);

    if (p1 && p2) {
        const routeUrl = `https://graphhopper.com/api/1/route?point=${p1.point.lat},${p1.point.lng}&point=${p2.point.lat},${p2.point.lng}&vehicle=car&locale=en&calc_points=false&key=${API_KEY}`;
        const response = await fetch(routeUrl);
        const data = await response.json();
        if (data.paths) {
            console.log("Distance (km):", data.paths[0].distance / 1000);
        } else {
            console.log("Route error:", data);
        }
    }
};

test();
