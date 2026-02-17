import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Clock,
    CheckCircle2,
    ArrowRight,
    Loader2,
    MapPin,
    User,
    Car,
    Calendar,
    ChevronRight,
    Search,
    Navigation,
    Phone
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DriverDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);
    const [driverProfile, setDriverProfile] = useState(null);
    const [statusLoading, setStatusLoading] = useState(false);

    useEffect(() => {
        fetchBookings();
        fetchDriverProfile();
    }, []);

    const fetchDriverProfile = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/drivers/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDriverProfile(res.data);
        } catch (err) {
            console.error('Error fetching driver profile:', err);
        }
    };

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            // Show all 'booked' bookings (to be accepted) and those already assigned to this driver (if driverId exists)
            // For now, simplify to all 'booked' and 'ongoing'
            if (Array.isArray(res.data)) {
                setBookings(res.data.filter(b => b.status === 'booked' || b.status === 'ongoing'));
            } else {
                console.error('Invalid bookings data format:', res.data);
                setBookings([]);
            }
        } catch (err) {
            console.error('Error fetching bookings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptRide = async (bookingId) => {
        setProcessing(bookingId);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/accept-ride`, { bookingId }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchBookings();
            fetchDriverProfile(); // Refresh status as it might change to 'assigned'
        } catch (err) {
            console.error('Error accepting ride:', err);
            alert('Failed to accept ride: ' + (err.response?.data?.message || err.message));
        } finally {
            setProcessing(null);
        }
    };

    const toggleDuty = async () => {
        setStatusLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.patch(`${import.meta.env.VITE_API_BASE_URL}/api/drivers/status`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchDriverProfile();
        } catch (err) {
            console.error('Error toggling duty:', err);
            alert('Failed to update status');
        } finally {
            setStatusLoading(false);
        }
    };

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-xl shadow-gray-200/50">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} mb-4`}>
                <Icon size={24} />
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
            <h3 className="text-2xl font-black text-gray-900">{value}</h3>
        </div>
    );

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="w-12 h-12 animate-spin text-yellow-400" />
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Driver Terminal</h1>
                    <p className="text-gray-400 mt-1 font-bold text-xs uppercase tracking-widest leading-none">Job Queue & Assignment Monitoring</p>
                </div>
                <button
                    onClick={toggleDuty}
                    disabled={statusLoading}
                    className={`px-5 py-2.5 rounded-2xl border flex items-center gap-3 transition-all active:scale-95 group ${driverProfile?.status === 'active'
                        ? 'bg-green-50 border-green-100 text-green-700 hover:bg-green-100'
                        : driverProfile?.status === 'assigned'
                            ? 'bg-blue-50 border-blue-100 text-blue-700'
                            : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'
                        }`}
                >
                    <div className={`w-2 h-2 rounded-full ${driverProfile?.status === 'active' ? 'bg-green-500 animate-ping' :
                        driverProfile?.status === 'assigned' ? 'bg-blue-500' : 'bg-red-400'
                        }`} />
                    <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                        {driverProfile?.status === 'active' ? 'Go Offline' : driverProfile?.status === 'assigned' ? 'On Mission' : 'Go Online'}
                    </span>
                    {statusLoading ? <Loader2 size={12} className="animate-spin" /> : <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Available Jobs"
                    value={bookings.filter(b => b.driverStatus !== 'assigned').length}
                    icon={Navigation}
                    color="bg-yellow-100 text-yellow-600"
                />
                <StatCard
                    title="Active Missions"
                    value={bookings.filter(b => b.status === 'ongoing').length}
                    icon={Clock}
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    title="Real-time Rating"
                    value={driverProfile?.rating ? driverProfile.rating.toFixed(1) : "4.5"}
                    icon={CheckCircle2}
                    color="bg-green-100 text-green-600"
                />
            </div>

            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-200/50 overflow-hidden">
                <div className="p-8 border-bottom border-gray-50 flex items-center justify-between">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Upcoming Job Opportunities</h3>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                        <span className="text-gray-900 text-[10px] font-black uppercase tracking-widest">
                            Real-time assignments
                        </span>
                    </div>
                </div>

                <div className="divide-y divide-gray-50">
                    <AnimatePresence mode='popLayout'>
                        {bookings.map((booking, idx) => (
                            <motion.div
                                key={booking._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: idx * 0.05 }}
                                className="p-8 hover:bg-gray-50/50 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-8 group"
                            >
                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border ${booking.driverStatus === 'assigned'
                                            ? 'bg-blue-50 text-blue-600 border-blue-100'
                                            : 'bg-yellow-50 text-yellow-600 border-yellow-100'
                                            }`}>
                                            {booking.driverStatus === 'assigned' ? 'Job Accepted' : 'Awaiting Driver'}
                                        </span>
                                        <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">UID: {booking._id.slice(-6)}</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white transition-colors border border-gray-100">
                                                <User size={18} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em]">Customer</p>
                                                <p className="font-black text-gray-900 uppercase italic">{booking.customerName}</p>
                                                <p className="text-gray-500 font-bold text-[10px] flex items-center gap-1">
                                                    <Phone size={10} /> {booking.customerPhone}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white transition-colors border border-gray-100">
                                                <MapPin size={18} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em]">Pickup Location</p>
                                                <p className="font-black text-gray-900 uppercase italic truncate max-w-[200px]">{booking.pickupLocation}</p>
                                                <p className="text-gray-500 font-bold text-[10px]">Rental Service</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white transition-colors border border-gray-100">
                                                <Calendar size={18} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em]">Date</p>
                                                <p className="font-black text-gray-900 uppercase italic">{booking.date}</p>
                                                <p className="text-gray-500 font-bold text-[10px]">{booking.days} Day Rental</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    {booking.driverStatus !== 'assigned' ? (
                                        <button
                                            onClick={() => handleAcceptRide(booking._id)}
                                            disabled={processing === booking._id}
                                            className="px-10 py-5 bg-yellow-400 hover:bg-yellow-500 text-gray-900 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50 shadow-xl shadow-yellow-100 group-hover:bg-gray-900 group-hover:text-white"
                                        >
                                            {processing === booking._id ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle2 size={14} />}
                                            Accept Mission
                                        </button>
                                    ) : (
                                        <div className="px-8 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] border border-gray-100 flex items-center gap-2">
                                            <CheckCircle2 size={14} className="text-blue-500" />
                                            Mission Assigned
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {bookings.length === 0 && (
                        <div className="p-20 text-center space-y-4">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
                                <Car className="text-gray-300" size={32} />
                            </div>
                            <h4 className="text-gray-900 font-black uppercase italic text-xl">No active jobs</h4>
                            <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">Check back later for new rental assignments</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DriverDashboard;
