import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Activity,
    Clock,
    User,
    Shield,
    Database,
    ExternalLink,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Search,
    Filter,
    ArrowDownWideNarrow
} from 'lucide-react';
import { motion } from 'framer-motion';

const PerformanceLogs = () => {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activityType, setActivityType] = useState('admin'); // 'admin', 'staff', 'driver'

    useEffect(() => {
        fetchActivity();
    }, []);

    const fetchActivity = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken');
            const endpoint = activityType === 'admin'
                ? `${import.meta.env.VITE_API_BASE_URL}/api/admin/activity`
                : activityType === 'staff'
                    ? `${import.meta.env.VITE_API_BASE_URL}/api/admin/activity/staff`
                    : `${import.meta.env.VITE_API_BASE_URL}/api/admin/activity/driver`;

            const res = await axios.get(endpoint, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            if (Array.isArray(res.data)) {
                setActivities(res.data);
            } else {
                console.error('Activities API returned non-array:', res.data);
                setActivities([]);
            }
        } catch (err) {
            console.error('Error fetching activity:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivity();
    }, [activityType]);

    const getActionStyle = (type) => {
        if (type.includes('ADD')) return { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' };
        if (type.includes('UPDATE')) return { icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' };
        if (type.includes('DELETE')) return { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' };
        return { icon: Shield, color: 'text-slate-400', bg: 'bg-slate-400/10' };
    };

    const filteredActivities = activities.filter(a => {
        const matchesSearch = a.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            a.actionType?.toLowerCase().includes(searchTerm.toLowerCase());

        const user = a.adminId || a.staffId || a.driverId;
        const matchesUser = user?.name?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesSearch || matchesUser;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Audit Archive</h1>
                    <p className="text-gray-400 mt-2 font-bold text-xs uppercase tracking-widest">Immutable logs of all administrative operations</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={fetchActivity} className="p-3 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-gray-900 transition-all shadow-lg shadow-gray-200/50">
                        <Activity className="w-5 h-5" />
                    </button>
                    <div className="bg-yellow-400/10 text-yellow-600 px-4 py-2 rounded-xl border border-yellow-400/20 text-xs font-bold flex items-center gap-2">
                        <Database className="w-4 h-4" />
                        Live Ledger
                    </div>
                </div>
            </div>

            <div className="bg-white border border-gray-100 rounded-[2.5rem] overflow-hidden shadow-xl shadow-gray-200/50 flex flex-col h-[700px]">
                <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2 p-1 bg-gray-50 rounded-2xl border border-gray-100">
                        {['admin', 'staff', 'driver'].map(type => (
                            <button
                                key={type}
                                onClick={() => setActivityType(type)}
                                className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activityType === type
                                    ? 'bg-white text-black shadow-sm'
                                    : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                {type}
                            </button>
                        ))}
                    </div>
                    <div className="relative flex-1 max-w-lg w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-yellow-500 transition-all" />
                        <input
                            type="text"
                            placeholder="Search by action, user or event..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-[10px] font-black uppercase tracking-widest text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all placeholder:text-gray-300"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar p-0">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-full gap-4">
                            <Loader2 className="w-10 h-10 animate-spin text-yellow-400" />
                            <p className="text-gray-400 font-extrabold text-[10px] uppercase tracking-[0.3em] animate-pulse">Syncing with blockchain...</p>
                        </div>
                    ) : filteredActivities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-50">
                            <Database className="w-16 h-16 text-gray-300 mb-4" />
                            <p className="text-gray-400">No activity logs found for current period</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {filteredActivities.map((log, index) => {
                                const style = getActionStyle(log.actionType);
                                return (
                                    <motion.div
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        key={log._id}
                                        className="p-6 hover:bg-gray-50 transition-all flex items-start gap-6 group"
                                    >
                                        <div className={`p-3 rounded-2xl ${style.bg} border border-gray-100 shrink-0`}>
                                            <style.icon className={`w-6 h-6 ${style.color}`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-4 mb-2">
                                                <div>
                                                    <span className={`text-[10px] font-extrabold uppercase tracking-widest ${style.color} px-2 py-0.5 rounded-full ${style.bg} border border-current opacity-70`}>
                                                        {log.actionType}
                                                    </span>
                                                    <h3 className="text-gray-900 font-medium mt-2 leading-relaxed">{log.description}</h3>
                                                </div>
                                                <div className="flex items-center gap-2 text-gray-400 text-[10px] font-bold uppercase tracking-tight shrink-0">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6 mt-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] text-yellow-600 font-bold">
                                                        {(log.adminId || log.staffId || log.driverId)?.name.charAt(0)}
                                                    </div>
                                                    <span className="text-xs text-gray-600 font-medium">{(log.adminId || log.staffId || log.driverId)?.name}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                                    <Shield className="w-3.5 h-3.5" />
                                                    <span>{activityType.charAt(0).toUpperCase() + activityType.slice(1)} Node</span>
                                                </div>
                                                {log.bookingId && (
                                                    <div className="flex items-center gap-1.5 text-xs text-yellow-600/60 hover:text-yellow-600 transition-colors cursor-pointer">
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                        <span>Booking: {log.bookingId._id?.substring(18)}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PerformanceLogs;
