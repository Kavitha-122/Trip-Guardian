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
    Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StaffDashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });

            if (Array.isArray(res.data)) {
                // Filter for 'booked' and 'ongoing' for staff dashboard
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

    const handleConfirmPickup = async (bookingId) => {
        setProcessing(bookingId);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/confirm-pickup`, { bookingId }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            fetchBookings();
        } catch (err) {
            console.error('Error confirming pickup:', err);
            alert('Failed to confirm pickup: ' + (err.response?.data?.message || err.message));
        } finally {
            setProcessing(null);
        }
    };

    const handleConfirmReturn = async (bookingId) => {
        setProcessing(bookingId);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/confirm-return`, { bookingId }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            fetchBookings();
        } catch (err) {
            console.error('Error confirming return:', err);
            alert('Failed to confirm return: ' + (err.response?.data?.message || err.message));
        } finally {
            setProcessing(null);
        }
    };

    const filteredBookings = bookings.filter(b =>
        b.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.vehicle?.model?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b._id.slice(-6).includes(searchTerm)
    );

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
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Staff Operations</h1>
                    <p className="text-gray-400 mt-1 font-bold text-xs uppercase tracking-widest leading-none">Vehicle Handover & Return Management</p>
                </div>
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-yellow-400 transition-colors" size={18} />
                    <input
                        type="text"
                        placeholder="SEARCH BOOKINGS..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white border border-gray-100 pl-12 pr-6 py-4 rounded-2xl w-full md:w-[300px] outline-none focus:ring-2 ring-yellow-400/20 transition-all font-bold text-xs uppercase tracking-widest"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Pending Handover"
                    value={bookings.filter(b => b.status === 'booked').length}
                    icon={Clock}
                    color="bg-yellow-100 text-yellow-600"
                />
                <StatCard
                    title="Ongoing Rentals"
                    value={bookings.filter(b => b.status === 'ongoing').length}
                    icon={Car}
                    color="bg-blue-100 text-blue-600"
                />
                <StatCard
                    title="Sync Status"
                    value="Active"
                    icon={CheckCircle2}
                    color="bg-green-100 text-green-600"
                />
            </div>

            <div className="bg-white rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-200/50 overflow-hidden">
                <div className="p-8 border-bottom border-gray-50 flex items-center justify-between">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Active Operations Queue</h3>
                    <span className="bg-gray-900 text-white text-[10px] font-black px-4 py-2 rounded-full uppercase tracking-widest">
                        {filteredBookings.length} Total
                    </span>
                </div>

                <div className="divide-y divide-gray-50">
                    <AnimatePresence mode='popLayout'>
                        {filteredBookings.map((booking, idx) => (
                            <motion.div
                                key={booking._id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ delay: idx * 0.05 }}
                                className="p-8 hover:bg-gray-50/50 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-8 group"
                            >
                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center gap-3">
                                        <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border ${booking.status === 'booked'
                                            ? 'bg-yellow-50 text-yellow-600 border-yellow-100'
                                            : 'bg-blue-50 text-blue-600 border-blue-100'
                                            }`}>
                                            {booking.status}
                                        </span>
                                        <span className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">#{booking._id.slice(-6)}</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white transition-colors border border-gray-100">
                                                <User size={18} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em]">Customer</p>
                                                <p className="font-black text-gray-900 uppercase italic">{booking.customerName}</p>
                                                <p className="text-gray-500 font-bold text-[10px]">{booking.customerPhone}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white transition-colors border border-gray-100">
                                                <Car size={18} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em]">Vehicle</p>
                                                <p className="font-black text-gray-900 uppercase italic">{booking.vehicle?.model || 'Generic Cab'}</p>
                                                <p className="text-gray-500 font-bold text-[10px]">{booking.vehicle?.plateNumber || 'N/A'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-white transition-colors border border-gray-100">
                                                <Calendar size={18} />
                                            </div>
                                            <div>
                                                <p className="text-gray-400 text-[9px] font-black uppercase tracking-[0.2em]">Scheduled Date</p>
                                                <p className="font-black text-gray-900 uppercase italic">{booking.date}</p>
                                                <p className="text-gray-500 font-bold text-[10px]">Plan: {booking.days} Days</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    {booking.status === 'booked' ? (
                                        <button
                                            onClick={() => handleConfirmPickup(booking._id)}
                                            disabled={processing === booking._id}
                                            className="px-8 py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50"
                                        >
                                            {processing === booking._id ? <Loader2 className="animate-spin" size={14} /> : <ArrowRight size={14} />}
                                            Confirm Handover
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleConfirmReturn(booking._id)}
                                            disabled={processing === booking._id}
                                            className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50 shadow-lg shadow-green-200"
                                        >
                                            {processing === booking._id ? <Loader2 className="animate-spin" size={14} /> : <CheckCircle2 size={14} />}
                                            Confirm Return
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {filteredBookings.length === 0 && (
                        <div className="p-20 text-center space-y-4">
                            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100">
                                <Clock className="text-gray-300" size={32} />
                            </div>
                            <h4 className="text-gray-900 font-black uppercase italic text-xl">Operational queue empty</h4>
                            <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">No pending handovers or returns at this moment</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StaffDashboard;
