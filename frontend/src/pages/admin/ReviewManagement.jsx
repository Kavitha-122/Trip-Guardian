import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Star, MessageSquare, Car, User, Calendar, Loader2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const ReviewManagement = () => {
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const apiBase = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : 'http://localhost:5001/api';

    useEffect(() => {
        const fetchTripsWithReviews = async () => {
            try {
                const token = localStorage.getItem('adminToken');
                const res = await axios.get(`${apiBase}/admin/trips`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'ngrok-skip-browser-warning': 'true'
                    }
                });

                // Filter for trips that have at least one rating
                const ratedTrips = (Array.isArray(res.data) ? res.data : []).filter(
                    trip => trip.vehicleRating || trip.driverRating
                );

                setTrips(ratedTrips);
            } catch (err) {
                console.error('Error fetching reviews:', err);
                setError('Failed to load reviews.');
            } finally {
                setLoading(false);
            }
        };

        fetchTripsWithReviews();
    }, []);

    const RatingStars = ({ rating, label }) => (
        <div className="flex flex-col gap-1">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</span>
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`w-4 h-4 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                    />
                ))}
            </div>
        </div>
    );

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-96">
            <Loader2 className="w-10 h-10 animate-spin text-yellow-500 mb-4" />
            <p className="text-gray-500 font-bold text-xs uppercase tracking-widest">Loading Review Database...</p>
        </div>
    );

    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Review Archive</h1>
                    <p className="text-gray-400 mt-1 font-bold text-xs uppercase tracking-widest">Fleet Feedback & Performance Insights</p>
                </div>
                <div className="px-5 py-2 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-yellow-500" />
                    <span className="text-[10px] font-black text-gray-900 uppercase tracking-widest leading-none">
                        {trips.length} Total Reviews
                    </span>
                </div>
            </div>

            {error && (
                <div className="p-6 bg-red-50 border border-red-100 rounded-[2rem] text-red-500 font-bold text-sm text-center">
                    {error}
                </div>
            )}

            {trips.length === 0 ? (
                <div className="bg-white border border-gray-100 p-20 rounded-[3rem] shadow-xl shadow-gray-200/50 text-center">
                    <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-6" />
                    <h3 className="text-xl font-black text-gray-900 uppercase italic">No Reviews Detected</h3>
                    <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-2">Check back after trips are completed</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {trips.map((trip, index) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            key={trip._id}
                            className="bg-white border border-gray-100 p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50 group hover:border-yellow-400/50 transition-all flex flex-col md:flex-row gap-8"
                        >
                            {/* Trip Summary Info */}
                            <div className="md:w-1/4 space-y-4 border-b md:border-b-0 md:border-r border-gray-100 pb-6 md:pb-0 md:pr-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100 group-hover:bg-yellow-50 group-hover:text-yellow-600 transition-colors">
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</p>
                                        <p className="text-xs font-black text-gray-900">{new Date(trip.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100">
                                        <Car className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Vehicle</p>
                                        <p className="text-xs font-black text-gray-900">{trip.vehicle?.model || 'System Default'}</p>
                                    </div>
                                </div>

                                {trip.driver && (
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 border border-gray-100">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Driver</p>
                                            <p className="text-xs font-black text-gray-900">{trip.driver?.name || 'N/A'}</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Ratings & Feedback */}
                            <div className="flex-1 space-y-6">
                                <div className="flex flex-wrap gap-8">
                                    {trip.vehicleRating && (
                                        <RatingStars rating={trip.vehicleRating} label="Vehicle Rating" />
                                    )}
                                    {trip.driverRating && (
                                        <RatingStars rating={trip.driverRating} label="Driver Rating" />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">User Feedback</p>
                                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 italic text-gray-700 text-sm font-medium leading-relaxed">
                                        "{trip.generalFeedback || trip.driverFeedback || 'User provided star ratings without textual commentary.'}"
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <span className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em]">ID: {trip._id}</span>
                                    <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest rounded-lg ${trip.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                        Trip {trip.status}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReviewManagement;
