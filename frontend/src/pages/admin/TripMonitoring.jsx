import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    MapPin,
    Calendar,
    Clock,
    User,
    Car,
    Search,
    Filter,
    ChevronRight,
    Loader2,
    Eye,
    CheckCircle,
    Info,
    ArrowRight,
    X,
    Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TripMonitoring = () => {
    const navigate = useNavigate();
    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTrip, setSelectedTrip] = useState(null);

    useEffect(() => {
        fetchTrips();
    }, []);

    const fetchTrips = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const apiBase = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api');
            const res = await axios.get(`${apiBase}/admin/trips`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            if (Array.isArray(res.data)) {
                setTrips(res.data);
            } else {
                console.error('Invalid trips data format:', res.data);
                setTrips([]);
            }
        } catch (err) {
            console.error('Error fetching trips:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTrip = async (e, tripId) => {
        e.stopPropagation(); // Prevent row click
        if (window.confirm('Are you sure you want to delete this trip record? This action cannot be undone.')) {
            try {
                const token = localStorage.getItem('adminToken');
                const apiBase = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : (import.meta.env.VITE_API_URL || 'http://localhost:5001/api');
                await axios.delete(`${apiBase}/admin/trips/${tripId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'ngrok-skip-browser-warning': 'true'
                    }
                });
                setTrips(trips.filter(t => t._id !== tripId));
                if (selectedTrip && selectedTrip._id === tripId) setSelectedTrip(null);
            } catch (err) {
                console.error('Error deleting trip:', err);
                alert('Failed to delete trip');
            }
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'ongoing': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'booked': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
        }
    };

    const filteredTrips = trips.filter(t =>
        t.pickupLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.dropoffLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.user?.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Mission Control</h1>
                    <p className="text-gray-400 mt-2 font-bold text-xs uppercase tracking-widest">Monitor all active and historical trip data</p>
                </div>
                <div className="flex items-center gap-4 bg-white border border-gray-100 p-2 rounded-2xl shadow-lg shadow-gray-200/50">
                    <div className="px-4 py-2 bg-yellow-400 rounded-xl text-black font-bold text-sm shadow-lg shadow-yellow-400/20">All Trips</div>
                    <div onClick={() => navigate('/admin/live-monitoring')} className="px-4 py-2 hover:bg-gray-50 rounded-xl text-gray-400 font-bold text-sm transition-all cursor-pointer">Live Map</div>
                </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-[2.5rem] overflow-hidden shadow-xl shadow-gray-200/50">
                <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-yellow-500 transition-all" />
                        <input
                            type="text"
                            placeholder="Filter by ID, location or user..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-[10px] font-black uppercase tracking-widest text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all placeholder:text-gray-300"
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-gray-400 text-sm font-medium">Sort by:</span>
                        <select className="bg-gray-50 border border-gray-100 text-gray-700 text-sm rounded-2xl px-4 py-2 outline-none font-bold">
                            <option>Newest First</option>
                            <option>Oldest First</option>
                            <option>Status</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50">
                                <th className="px-8 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">Trip Entity</th>
                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">Route & Distance</th>
                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">Timeline</th>
                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">Operational Status</th>
                                <th className="px-6 py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">
                                        <Loader2 className="w-10 h-10 animate-spin text-yellow-400 mx-auto" />
                                        <p className="mt-4 text-gray-400 font-extrabold text-[10px] uppercase tracking-[0.3em] animate-pulse">Retrieving flight logs...</p>
                                    </td>
                                </tr>
                            ) : filteredTrips.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">
                                        <div className="w-16 h-16 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
                                            <Info className="w-8 h-8 text-gray-300" />
                                        </div>
                                        <p className="text-gray-400 font-medium">No trip records found matching your criteria</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredTrips.map(trip => (
                                    <tr key={trip._id} className="hover:bg-gray-50 transition-colors group cursor-pointer" onClick={() => {
                                        console.log('Selected trip data:', trip);
                                        setSelectedTrip(trip);
                                    }}>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100">
                                                    <Car className="w-5 h-5 text-yellow-500" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900 group-hover:text-yellow-500 transition-colors">{trip.vehicle?.model || 'Unknown Fleet'}</p>
                                                    <p className="text-[10px] text-gray-400 mt-0.5">ID: {trip._id.substring(18)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col gap-1.5 min-w-[200px]">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                                                    <span className="text-xs text-gray-700 truncate max-w-[150px]">{trip.pickupLocation}</span>
                                                </div>
                                                <div className="ml-[3px] w-[1px] h-3 bg-gray-200" />
                                                <div className="flex items-center gap-2">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-600" />
                                                    <span className="text-xs text-gray-700 truncate max-w-[150px]">{trip.dropoffLocation}</span>
                                                </div>
                                                <div className="mt-1 flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                                                    <span>{trip.distance} KM</span>
                                                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                                                    <span>₹{trip.totalPrice?.toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 font-mono">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-xs text-gray-900">
                                                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                                    {trip.date}
                                                </div>
                                                {trip.actualPickupTime && (
                                                    <div className="flex items-center gap-2 text-[10px] text-blue-600 font-bold">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        Picked: {new Date(trip.actualPickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                )}
                                                {trip.actualReturnTime && (
                                                    <div className="flex items-center gap-2 text-[10px] text-green-600 font-bold">
                                                        <CheckCircle className="w-3.5 h-3.5" />
                                                        Returned: {new Date(trip.actualReturnTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col items-start gap-2">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getStatusColor(trip.status)}`}>
                                                    {trip.status}
                                                </span>
                                                {trip.pickupBranch && trip.returnBranch && trip.pickupBranch._id !== trip.returnBranch._id && (
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-purple-500/10 text-purple-500 border border-purple-500/20">
                                                        Cross-Branch Return
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <button className="p-3 bg-gray-50 rounded-xl hover:bg-yellow-50 border border-gray-100 text-gray-400 hover:text-yellow-500 transition-all">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={(e) => handleDeleteTrip(e, trip._id)}
                                                className="p-3 ml-2 bg-red-50 rounded-xl hover:bg-red-100 border border-red-100 text-red-400 hover:text-red-500 transition-all"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Detailed Sidebar/Modal for Trip Details */}
            <AnimatePresence>
                {selectedTrip && (
                    <div className="fixed inset-0 z-[60] flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedTrip(null)}
                            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="relative w-full max-w-xl bg-white border-l border-gray-100 h-full p-10 overflow-y-auto shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-10">
                                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Telemetry Data</h2>
                                <button onClick={() => setSelectedTrip(null)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-all">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-10">
                                {/* Status Header */}
                                <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl flex items-center justify-between">
                                    <div>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Current Protocol</p>
                                        <p className="text-xl font-bold text-gray-900 capitalize">{selectedTrip.status}</p>
                                    </div>
                                    <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center border border-green-500/20">
                                        <CheckCircle className="w-6 h-6 text-green-500" />
                                    </div>
                                </div>

                                {/* Entities */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block px-1">Customer Profile</label>
                                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                            <p className="text-gray-900 font-bold">
                                                {selectedTrip.customerName || selectedTrip.user?.name || 'Guest User'}
                                            </p>
                                            <p className="text-xs text-gray-600 mt-1">
                                                {selectedTrip.user?.email || 'No email provided'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-3">
                                                📞 {selectedTrip.customerPhone || selectedTrip.user?.phone || 'No phone provided'}
                                            </p>
                                            {(selectedTrip.customerAddress || selectedTrip.user?.address) ? (
                                                <p className="text-xs text-gray-500 mt-2 italic">
                                                    📍 {selectedTrip.customerAddress || selectedTrip.user?.address}
                                                </p>
                                            ) : (
                                                <p className="text-xs text-gray-400 mt-2 italic">No address on file</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block px-1">Assigned Unit</label>
                                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                                            <p className="text-gray-900 font-bold">
                                                {selectedTrip.driverId?.name || selectedTrip.driver?.name || 'Auto-Assigned Driver'}
                                            </p>
                                            <p className="text-xs text-gray-600 mt-1">
                                                🚗 Plate: {selectedTrip.driver?.cabNumber || 'Pending Assignment'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-3">
                                                📞 {selectedTrip.driverId?.phone || selectedTrip.driver?.phone || 'Contact via dispatch'}
                                            </p>
                                            {selectedTrip.driverStatus && (
                                                <p className="text-[10px] font-black uppercase tracking-widest mt-2 text-blue-500">
                                                    Status: {selectedTrip.driverStatus}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Staff Involvement */}
                                {selectedTrip.handledByStaffId && (
                                    <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl">
                                        <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Handled By Official Staff</p>
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <User className="w-4 h-4 text-blue-500" />
                                            </div>
                                            <p className="text-sm font-bold text-blue-700">{selectedTrip.handledByStaffId.name}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Timeline */}
                                <div className="bg-gray-50 border border-gray-100 rounded-3xl p-8 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-4 opacity-5">
                                        <MapPin className="w-32 h-32" />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-6">Navigation Hub</h3>
                                    <div className="space-y-8 relative">
                                        <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-gray-200" />
                                        <div className="relative pl-8">
                                            <div className="absolute left-0 top-1 w-4 h-4 bg-yellow-500 border-4 border-white rounded-full" />
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Origin</p>
                                            <p className="text-sm font-medium text-gray-900 mt-1 leading-relaxed">{selectedTrip.pickupLocation}</p>
                                        </div>
                                        <div className="relative pl-8">
                                            <div className="absolute left-0 top-1 w-4 h-4 bg-yellow-600 border-4 border-white rounded-full" />
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Destination</p>
                                            <p className="text-sm font-medium text-gray-900 mt-1 leading-relaxed">{selectedTrip.dropoffLocation}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Financials */}
                                <div className="bg-gray-50 border border-gray-100 p-8 rounded-3xl">
                                    <h3 className="text-lg font-bold text-gray-900 mb-6">Financial Settlement</h3>
                                    {selectedTrip.fareBreakdown ? (
                                        <div className="space-y-4">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Base Logistics</span>
                                                <span className="text-gray-900 font-medium">₹{selectedTrip.fareBreakdown.baseFare?.toLocaleString() || 0}</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Distance Surcharge</span>
                                                <span className="text-gray-900 font-medium">₹{selectedTrip.fareBreakdown.distanceCharge?.toLocaleString() || 0}</span>
                                            </div>
                                            {selectedTrip.fareBreakdown.fuelCharge && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-500">Fuel Charge</span>
                                                    <span className="text-gray-900 font-medium">₹{selectedTrip.fareBreakdown.fuelCharge.toLocaleString()}</span>
                                                </div>
                                            )}
                                            {selectedTrip.fareBreakdown.driverAllowance && (
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-500">Driver Allowance</span>
                                                    <span className="text-gray-900 font-medium">₹{selectedTrip.fareBreakdown.driverAllowance.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Operational Taxes (GST)</span>
                                                <span className="text-gray-900 font-medium">₹{(selectedTrip.fareBreakdown.tax || selectedTrip.fareBreakdown.taxAmount || 0).toLocaleString()}</span>
                                            </div>
                                            {selectedTrip.fareBreakdown.relocationFee > 0 && (
                                                <div className="flex justify-between text-sm text-purple-600 font-bold">
                                                    <span>Relocation Fee</span>
                                                    <span>₹{selectedTrip.fareBreakdown.relocationFee.toLocaleString()}</span>
                                                </div>
                                            )}
                                            {selectedTrip.fareBreakdown.extraDayCharges > 0 && (
                                                <div className="flex justify-between text-sm text-red-600 font-bold">
                                                    <span>Extra Day Charges (Late Return)</span>
                                                    <span>₹{selectedTrip.fareBreakdown.extraDayCharges.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                                                <span className="text-gray-900 font-bold">Consolidated Total</span>
                                                <span className="text-2xl font-extrabold text-yellow-600">₹{(selectedTrip.totalPrice || selectedTrip.fareBreakdown.totalAmount || 0).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <p className="text-gray-400 text-sm">No fare breakdown available</p>
                                            <p className="text-2xl font-extrabold text-yellow-600 mt-4">₹{(selectedTrip.totalPrice || 0).toLocaleString()}</p>
                                            <p className="text-xs text-gray-400 mt-1">Total Amount</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TripMonitoring;
