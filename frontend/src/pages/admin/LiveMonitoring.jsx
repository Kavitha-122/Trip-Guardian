import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import L from 'leaflet';

// Fix leaflet marker icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const API_URL = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : 'http://localhost:5001/api';

import { io } from 'socket.io-client';

const LiveMonitoring = () => {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchActiveTrips = async () => {
        setLoading(true);
        try {
            setError(null);
            console.log('Fetching active trips...');
            const response = await axios.get(`${API_URL}/tracking/active`, {
                headers: { 'ngrok-skip-browser-warning': 'true' }
            });

            console.log('Active trips data:', response.data);
            if (Array.isArray(response.data)) {
                setTrips(response.data);
            } else {
                console.error('Expected array but got:', response.data);
                setTrips([]);
            }
        } catch (error) {
            console.error('Error fetching active trips:', error);
            setError('Failed to fetch data. Ensure backend is running.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActiveTrips();
        const interval = setInterval(fetchActiveTrips, 5000); // Keep polling as backup

        // Socket IO Connection
        const socket = io(API_URL.replace('/api', ''), {
            transports: ['websocket'],
            reconnection: true,
            extraHeaders: {
                "ngrok-skip-browser-warning": "true"
            }
        });

        socket.on('connect', () => {
            console.log('Connected to Live Tracking Socket');
        });

        socket.on('location-update', (data) => {
            console.log('Real-time update:', data);
            setTrips(prevTrips => {
                return prevTrips.map(trip => {
                    if (trip.booking._id === data.bookingId) {
                        return {
                            ...trip,
                            location: {
                                ...trip.location,
                                coordinates: {
                                    lat: data.lat,
                                    lng: data.lng
                                },
                                timestamp: data.timestamp,
                                speed: data.speed || 0 // Speed might be missing in basic update
                            }
                        };
                    }
                    return trip;
                });
            });
        });

        return () => {
            clearInterval(interval);
            socket.disconnect();
        };
    }, []);

    // Center map on first trip or default
    const defaultCenter = [12.9716, 77.5946]; // Bangalore

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Live Trip Monitoring</h1>
                <button
                    onClick={fetchActiveTrips}
                    className="bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 transition"
                >
                    Refresh Data
                </button>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}

            {loading && trips.length === 0 && (
                <div className="text-gray-500 mb-4">Loading active trips...</div>
            )}

            <div className="flex gap-6">
                <div className="w-1/3 bg-white p-4 rounded-lg shadow h-[600px] overflow-y-auto">
                    <h2 className="text-xl font-semibold mb-4">Active Trips ({trips.length})</h2>
                    {trips.length === 0 ? (
                        <p className="text-gray-500">No active trips currently.</p>
                    ) : (
                        trips.map(({ booking, location }) => (
                            <div key={booking._id} className="border-b py-3 last:border-0 hover:bg-gray-50 p-2 rounded cursor-pointer">
                                <p className="font-bold text-gray-800">{booking.customerName || 'Customer'}</p>
                                <p className="text-sm text-gray-600">ID: {booking._id}</p>
                                <p className="text-sm text-emerald-600 font-medium capitalize">Status: {booking.status}</p>
                                {location && location.timestamp ? (
                                    <p className="text-xs text-gray-400 mt-1">
                                        Last update: {new Date(location.timestamp).toLocaleTimeString()}
                                    </p>
                                ) : (
                                    <p className="text-xs text-amber-500 mt-1 italic">
                                        Awaiting first location update...
                                    </p>
                                )}
                            </div>
                        ))
                    )}
                </div>

                <div className="w-2/3 h-[600px] bg-gray-200 rounded-lg overflow-hidden shadow">
                    <MapContainer center={defaultCenter} zoom={11} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        {trips
                            .filter(t => t.location && t.location.coordinates && typeof t.location.coordinates.lat === 'number' && typeof t.location.coordinates.lng === 'number')
                            .map(({ booking, location }) => (
                                <Marker
                                    key={booking._id}
                                    position={[location.coordinates.lat, location.coordinates.lng]}
                                >
                                    <Popup>
                                        <div className="p-1">
                                            <strong>{booking.customerName}</strong><br />
                                            Status: {booking.status}<br />
                                            Speed: {location.speed} km/h
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                    </MapContainer>
                </div>
            </div>
        </div>
    );
};

export default LiveMonitoring;
