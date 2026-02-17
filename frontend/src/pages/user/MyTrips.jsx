import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    History,
    Search,
    Filter,
    Car,
    Calendar,
    Navigation,
    MapPin,
    Eye,
    XCircle,
    Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';

const MyTrips = () => {
    const navigate = useNavigate();
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrips();
    }, []);

    const fetchTrips = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/my-bookings/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTrips(res.data);
        } catch (err) {
            console.error('Error fetching trips:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this trip? This action cannot be undone.")) return;

        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${bookingId}/cancel`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Trip cancelled successfully.');
            fetchTrips(); // Refresh list
        } catch (err) {
            console.error('Cancellation failed:', err);
            alert(err.response?.data?.message || 'Failed to cancel trip');
        }
    };

    return (
        <div className="space-y-8 bg-[#f8f9fb] p-8 min-h-screen">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Trip History</h1>
                    <p className="text-gray-500 mt-2 font-bold text-xs uppercase tracking-widest italic">Archive of your logistics and travel data</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 rounded-xl text-white text-xs font-black shadow-lg shadow-black/20 active:scale-95 transition-all">
                        <History className="w-4 h-4" />
                        Export Log
                    </button>
                </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-[2.5rem] overflow-hidden shadow-xl shadow-gray-200/50">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Find trip by ID or location..."
                            className="w-full bg-white border border-gray-200 rounded-2xl py-3 pl-12 pr-4 text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all font-medium text-sm"
                        />
                    </div>
                    <div className="flex items-center gap-8">
                        <div className="text-right">
                            <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Total Trips</p>
                            <p className="text-xl font-black text-gray-900">{trips.length}</p>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
                        </div>
                    ) : trips.length === 0 ? (
                        <div className="text-center py-20">
                            <Car className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-400">No Journeys Recorded</h3>
                        </div>
                    ) : (
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Trip Entity</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Flow Details</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Financials</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">Status</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {trips.map((trip, i) => (
                                    <motion.tr
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        key={trip._id}
                                        className="hover:bg-gray-50/50 transition-all group"
                                    >
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 group-hover:text-yellow-600 group-hover:bg-yellow-50 transition-colors">
                                                    <Car className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">{trip.rideType?.toUpperCase() || 'CAB'}</p>
                                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-0.5">{trip._id.slice(-8).toUpperCase()}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                                    <span className="text-xs font-black text-gray-700 truncate max-w-[150px]">{trip.pickupLocation}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                    <span className="text-xs font-bold text-gray-400 uppercase italic">Returns to Pickup</span>
                                                </div>
                                                {trip.numberOfDays && (
                                                    <p className="text-[9px] font-black text-yellow-600 uppercase tracking-tighter mt-1 bg-yellow-50 px-2 py-0.5 rounded inline-block">
                                                        {trip.numberOfDays} Days • {trip.totalEstimatedKm} KM Est.
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div>
                                                <p className="text-sm font-black text-gray-900">₹{trip.totalPrice?.toLocaleString()}</p>
                                                <p className="text-[10px] text-gray-400 font-bold mt-0.5 uppercase">{new Date(trip.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${trip.status === 'completed'
                                                ? 'bg-green-50 text-green-700 border-green-100'
                                                : trip.status === 'cancelled' ? 'bg-red-50 text-red-700 border-red-100'
                                                    : trip.status === 'ongoing' ? 'bg-indigo-50 text-indigo-700 border-indigo-100 animate-pulse'
                                                        : 'bg-blue-50 text-blue-700 border-blue-100'
                                                }`}>
                                                {trip.status === 'ongoing' ? 'Trip Started' : trip.status}
                                            </span>
                                        </td>
                                        <td className="px-10 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {(trip.status === 'booked' || trip.status === 'pending') && (
                                                    <button
                                                        onClick={() => handleCancel(trip._id)}
                                                        className="p-2.5 bg-red-50 border border-red-100 rounded-xl text-red-500 hover:bg-red-100 hover:text-red-700 transition-all shadow-sm group/cancel"
                                                        title="Cancel Booking"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => navigate(`/live-tracking/${trip._id}?token=${trip.trackingToken}`)}
                                                    className="p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 hover:text-yellow-600 hover:border-yellow-200 transition-all shadow-sm"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyTrips;
