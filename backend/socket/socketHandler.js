import { Server } from 'socket.io';

// In-memory store for active trips (replace with Redis in production)
const activeTrips = new Map();

let io;

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};

export const setupSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: "*", // Allow all origins for dev; restrict in production
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log(`User Connected: ${socket.id}`);

        // --- AUTH MIDDLEWARE (Simplified) ---
        // In production, validate socket.handshake.auth.token here

        // --- JOIN TRIP ROOM ---
        // Rider/Driver joins a specific trip room to listen/emit updates
        socket.on('joinTripRoom', ({ tripId, userType }) => {
            socket.join(`trip:${tripId}`);
            console.log(`User ${socket.id} (${userType}) joined trip:${tripId}`);

            // If trip is already active, send last known location immediately
            if (activeTrips.has(tripId)) {
                socket.emit('tripUpdate', activeTrips.get(tripId));
            }
        });

        // --- START TRIP (Driver) ---
        socket.on('startTrip', ({ tripId }) => {
            console.log(`Trip ${tripId} started`);
            // Initialize trip state
            activeTrips.set(tripId, {
                status: 'ongoing',
                lastUpdate: new Date(),
                path: [] // Store history if needed
            });
            // Notify room
            io.to(`trip:${tripId}`).emit('tripStatus', 'ongoing');
        });

        // --- LOCATION UPDATE (Driver) ---
        socket.on('driverLocationUpdate', (data) => {
            const { tripId, lat, lng, heading, speed } = data;

            // Basic validation
            if (!activeTrips.has(tripId)) return;

            const tripState = activeTrips.get(tripId);

            // Calculate ETA/Distance (Simulation Logic)
            // In production, call OSRM/Google Routing API here
            // For now, we trust the client or use simple math

            const locationData = {
                lat,
                lng,
                heading,
                speed,
                timestamp: new Date(),
                // Mock augmentation
                eta: data.eta || 15,
                distanceRemaining: data.distanceRemaining || 5.0
            };

            // Update state
            tripState.lastUpdate = new Date();
            tripState.path.push({ lat, lng });
            activeTrips.set(tripId, tripState);

            // Broadcast to Room
            // We use 'tripLocation' to match frontend expectation
            io.to(`trip:${tripId}`).emit('tripLocation', locationData);
        });

        // --- END TRIP (Driver) ---
        socket.on('endTrip', ({ tripId }) => {
            console.log(`Trip ${tripId} ended`);
            activeTrips.delete(tripId);
            io.to(`trip:${tripId}`).emit('tripStatus', 'completed');
            // Clean up room? sockets leave automatically on disconnect usually
        });

        socket.on('disconnect', () => {
            console.log('User Disconnected', socket.id);
        });
    });

    return io;
};
