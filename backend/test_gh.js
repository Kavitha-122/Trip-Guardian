import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GRAPHHOPPER_API_KEY;

const geocode = async (address) => {
    const url = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(
        address + ", India"
    )}&limit=20&key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.hits && data.hits.length > 0) {
        console.log(`Hits for "${address}":`, data.hits.map(h => ({ name: h.name, city: h.city, state: h.state, osm_value: h.osm_value, osm_key: h.osm_key, point: h.point })));
        const prioritizedHit = data.hits.find(h =>
            h.osm_value === 'city' ||
            h.osm_value === 'town' ||
            h.city === h.name ||
            h.point_type === 'city'
        ) || data.hits[0];
        return prioritizedHit;
    }
    return null;
};

const test = async () => {
    console.log("Testing banglore to mysore...");
    const p1 = await geocode("banglore");
    const p2 = await geocode("mysore");

    console.log("banglore:", p1 ? p1.point : "Not found", p1 ? p1.name : "", p1 ? p1.city : "", p1 ? p1.state : "");
    console.log("mysore:", p2 ? p2.point : "Not found", p2 ? p2.name : "", p2 ? p2.city : "", p2 ? p2.state : "");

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
