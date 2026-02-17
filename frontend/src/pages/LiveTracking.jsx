import React, { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { MapPin, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* ================================
   CONFIG – API BASE (SAFE)
================================ */
const API_BASE =
    import.meta.env.VITE_API_BASE_URL
        ? `${import.meta.env.VITE_API_BASE_URL}/api`
        : "http://localhost:5001/api";

/* ================================
   FIX LEAFLET ICONS
================================ */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

/* ================================
   AUTO-RECENTER MAP COMPONENT
================================ */
function RecenterMap({ lat, lng }) {
    const map = useMap();
    useEffect(() => {
        if (lat && lng) {
            map.setView([lat, lng], map.getZoom());
            // Force a resize check to fix "grey screen" issues
            setTimeout(() => {
                map.invalidateSize();
            }, 100);
        }
    }, [lat, lng, map]);
    return null;
}

export default function LiveTracking() {
    const { bookingId } = useParams();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");

    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("Loading trip...");
    const [location, setLocation] = useState(null);

    const watchIdRef = useRef(null);

    /* ================================
       VALIDATE LINK
    ================================ */
    useEffect(() => {
        if (!bookingId || !token) {
            setStatus("error");
            setMessage("Invalid tracking link. Please check the SMS link.");
            return;
        }

        fetchTripStatus();
    }, [bookingId, token]);

    /* ================================
       FETCH TRIP STATUS
    ================================ */
    const fetchTripStatus = async () => {
        try {
            const res = await axios.get(
                `${API_BASE}/tracking/status/${bookingId}?token=${token}`,
                { headers: { "ngrok-skip-browser-warning": "true" } }
            );

            if (!res.data) {
                throw new Error("No trip data found");
            }

            if (res.data.status === "completed" || res.data.status === "cancelled") {
                setStatus("finished");
                setMessage("This trip has already ended.");
                return;
            }

            if (res.data.active) {
                setStatus("ready");
                setMessage("Trip active. Click to share your location.");
            } else {
                setStatus("waiting");
                setMessage(`Trip status: ${res.data.status || "pending"}`);
            }
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.message || "Unable to load trip details. Please try again.";
            setMessage(errorMsg);
        }
    };

    /* ================================
       START LOCATION TRACKING
    ================================ */
    const startTracking = () => {
        if (!navigator.geolocation) {
            setStatus("error");
            setMessage("Geolocation is not supported on this device.");
            return;
        }

        setStatus("active");
        setMessage("Starting GPS...");

        watchIdRef.current = navigator.geolocation.watchPosition(
            async (pos) => {
                const { latitude, longitude, accuracy } = pos.coords;

                setLocation({ lat: latitude, lng: longitude });
                setMessage(`Live tracking (accuracy ~${Math.round(accuracy)}m)`);

                try {
                    await axios.post(
                        `${API_BASE}/tracking/location`,
                        { bookingId, token, lat: latitude, lng: longitude, accuracy },
                        { headers: { "ngrok-skip-browser-warning": "true" } }
                    );
                } catch (e) {
                    console.error("Location send failed", e);
                }
            },
            (err) => {
                setStatus("error");
                setMessage(`GPS Error: ${err.message}`);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
            }
        );
    };

    /* ================================
       STOP TRACKING
    ================================ */
    const stopTracking = () => {
        if (watchIdRef.current) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        setStatus("ready");
        setMessage("Tracking stopped.");
    };

    /* ================================
       CLEANUP
    ================================ */
    useEffect(() => {
        return () => {
            if (watchIdRef.current) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
        };
    }, []);

    /* ================================
       UI
    ================================ */
    return (
        <div className="min-h-screen bg-gray-100 p-4 flex justify-center">
            <div className="w-full max-w-md bg-white rounded-xl shadow-lg">

                <div className="bg-blue-600 text-white p-4 text-center font-bold">
                    Live Trip Tracking
                </div>

                <div className="p-5 space-y-4">

                    <div className={`p-3 rounded flex items-center gap-2
            ${status === "error" ? "bg-red-100 text-red-700" :
                            status === "active" ? "bg-green-100 text-green-700" :
                                "bg-gray-100 text-gray-700"}`}>
                        {status === "active" ? <Loader2 className="animate-spin" /> :
                            status === "error" ? <AlertCircle /> :
                                <CheckCircle />}
                        <span>{message}</span>
                    </div>

                    {status === "ready" && (
                        <button
                            onClick={startTracking}
                            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold"
                        >
                            <MapPin className="inline mr-2" />
                            Start Sharing Location
                        </button>
                    )}

                    {status === "active" && (
                        <>
                            <div className="h-64 border rounded overflow-hidden relative bg-gray-200">
                                {location ? (
                                    <MapContainer
                                        center={[location.lat, location.lng]}
                                        zoom={15}
                                        style={{ height: "100%", width: "100%", position: "absolute", top: 0, left: 0 }}
                                    >
                                        <TileLayer
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        />
                                        <Marker position={[location.lat, location.lng]}>
                                            <Popup>You are here</Popup>
                                        </Marker>
                                        <RecenterMap lat={location.lat} lng={location.lng} />
                                    </MapContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-gray-500 font-medium">
                                        <Loader2 className="animate-spin mr-2" />
                                        Waiting for GPS...
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={stopTracking}
                                className="w-full bg-red-600 text-white py-2 rounded-lg font-bold hover:bg-red-700 transition-colors"
                            >
                                Stop Sharing
                            </button>
                        </>
                    )}

                    {status === "finished" && (
                        <div className="text-center text-gray-500">
                            Trip completed. Thank you.
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
