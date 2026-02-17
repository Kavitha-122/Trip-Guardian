// Mock Feature Store (Simulating Redis)
// Stores real-time metrics for pricing zones

const zoneData = new Map();

// Initialize mock data for a few zones
const INITIAL_ZONES = {
    'koramangala': { request_count: 50, driver_count: 20, traffic_score: 0.8 },
    'indiranagar': { request_count: 10, driver_count: 30, traffic_score: 0.2 },
    'mg_road': { request_count: 100, driver_count: 5, traffic_score: 0.95 }
};

// Seed data
for (const [zone, data] of Object.entries(INITIAL_ZONES)) {
    zoneData.set(zone, {
        ...data,
        last_updated: Date.now()
    });
}

export const featureStore = {
    /**
     * Get real-time features for a given location/zone
     * @param {string} zoneId 
     * @returns {object} Features { request_count, driver_count, traffic_score }
     */
    getZoneFeatures: async (zoneId) => {
        // Simulate network latency (2ms)
        await new Promise(resolve => setTimeout(resolve, 2));

        // Return data or default values
        return zoneData.get(zoneId) || { request_count: 0, driver_count: 10, traffic_score: 0.1 };
    },

    /**
     * Update metrics for a zone (e.g. from stream ingestion)
     * @param {string} zoneId 
     * @param {object} updates 
     */
    updateZoneMetrics: (zoneId, updates) => {
        const current = zoneData.get(zoneId) || { request_count: 0, driver_count: 10, traffic_score: 0.1 };
        zoneData.set(zoneId, { ...current, ...updates, last_updated: Date.now() });
    },

    // Helper to list all available zones for debugging
    getAllZones: () => Array.from(zoneData.keys())
};
