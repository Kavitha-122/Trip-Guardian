import { io } from "socket.io-client";

// MOCK DATA: Trip ID from the frontend URL example
const TRIP_ID = "123";
const SERVER_URL = "http://localhost:5000";

const socket = io(SERVER_URL);

// Coordinates: Path from MG Road to Koramangala
const route = [
    [12.9716, 77.5946],
    [12.9700, 77.5950],
    [12.9680, 77.5960],
    [12.9650, 77.5980],
    [12.9620, 77.6000],
    [12.9590, 77.6050],
    [12.9550, 77.6100],
    [12.9500, 77.6150],
    [12.9450, 77.6200],
    [12.9400, 77.6220],
    [12.9352, 77.6245]
];

console.log("Connecting to server...");

socket.on("connect", () => {
    console.log(`Connected with ID: ${socket.id}`);

    // 1. Join the trip room
    console.log(`Joining trip room: ${TRIP_ID}`);
    socket.emit("joinTripRoom", { tripId: TRIP_ID, userType: "driver" });

    // 2. Start Trip
    setTimeout(() => {
        console.log("Starting Trip...");
        socket.emit("startTrip", { tripId: TRIP_ID });

        // 3. Simulate Movement
        let index = 0;
        const interval = setInterval(() => {
            if (index >= route.length) {
                console.log("Trip Completed. Ending...");
                socket.emit("endTrip", { tripId: TRIP_ID });
                clearInterval(interval);
                socket.disconnect();
                process.exit(0);
                return;
            }

            const [lat, lng] = route[index];

            // Calculate mock ETA/Distance
            const distanceRemaining = (5.0 - (index * 0.5)).toFixed(1);
            const eta = Math.ceil(15 - (index * 1.5));

            console.log(`Sending Location: [${lat}, ${lng}] - ETA: ${eta}m`);

            socket.emit("driverLocationUpdate", {
                tripId: TRIP_ID,
                lat,
                lng,
                speed: 40, // km/h
                heading: 180,
                eta: Math.max(0, eta),
                distanceRemaining: Math.max(0, distanceRemaining)
            });

            index++;
        }, 1000); // FASTER UPDATE (1s) for quicker verification

    }, 2000);
});

socket.on("disconnect", () => {
    console.log("Disconnected from server");
});
