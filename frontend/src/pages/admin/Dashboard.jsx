import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Users,
    Car,
    TrendingUp,
    CalendarCheck,
    Clock,
    CheckCircle2,
    ArrowUpRight,
    ArrowDownRight,
    Loader2,
    MessageSquare,
    Star
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { motion } from 'framer-motion';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('adminToken');
                const headers = {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                };

                const [statsRes, tripsRes] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/stats`, { headers }),
                    axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/trips`, { headers })
                ]);

                if (statsRes.data && typeof statsRes.data === 'object') {
                    setStats(statsRes.data);
                }

                if (Array.isArray(tripsRes.data)) {
                    const latestReviews = tripsRes.data
                        .filter(t => t.vehicleRating || t.driverRating)
                        .slice(0, 3);
                    setReviews(latestReviews);
                }
            } catch (err) {
                console.error('Error fetching dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const chartData = [
        { name: 'Mon', bookings: 400, revenue: 2400 },
        { name: 'Tue', bookings: 300, revenue: 1398 },
        { name: 'Wed', bookings: 200, revenue: 9800 },
        { name: 'Thu', bookings: 278, revenue: 3908 },
        { name: 'Fri', bookings: 189, revenue: 4800 },
        { name: 'Sat', bookings: 239, revenue: 3800 },
        { name: 'Sun', bookings: 349, revenue: 4300 },
    ];

    if (loading) return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        </div>
    );

    const StatCard = ({ title, value, icon: Icon, color, bg, index }) => (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white border border-gray-100 p-6 rounded-[2.5rem] relative overflow-hidden group hover:border-yellow-400/50 transition-all shadow-xl shadow-gray-200/50"
        >
            <div className={`w-12 h-12 rounded-2xl ${bg.replace('bg-', 'bg-').replace('/10', '/20')} flex items-center justify-center ${color} mb-4 transition-transform group-hover:scale-110 shadow-sm border border-white`}>
                <Icon className="w-6 h-6" />
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{title}</p>
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">{value}</h3>
            <div className="absolute top-0 right-0 p-4 font-black text-gray-100 opacity-50 pointer-events-none select-none text-4xl italic">
                0{index + 1}
            </div>
            <div className={`absolute bottom-0 left-0 h-1 transition-all duration-500 group-hover:w-full bg-yellow-400 w-0`} />
        </motion.div>
    );

    return (
        <div className="space-y-10">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">System Overview</h1>
                    <p className="text-gray-400 mt-1 font-bold text-xs uppercase tracking-widest">Real-time performance & analytics</p>
                </div>
                <div className="px-5 py-2 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center gap-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Live Monitoring</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                <StatCard index={0} title="Total Revenue" value={`₹${stats?.totalRevenue?.toLocaleString()}`} icon={TrendingUp} color="text-yellow-600" bg="bg-yellow-400/10" />
                <StatCard index={1} title="Relocation Revenue" value={`₹${stats?.relocationRevenue?.toLocaleString() || 0}`} icon={TrendingUp} color="text-purple-600" bg="bg-purple-50" />
                <StatCard index={2} title="Running Trips" value={stats?.activeTrips} icon={Clock} color="text-gray-900" bg="bg-gray-100" />
                <StatCard index={3} title="Total Vehicles" value={stats?.totalVehicles} icon={Car} color="text-gray-900" bg="bg-gray-100" />
                <StatCard index={4} title="Active Users" value={stats?.totalUsers} icon={Users} color="text-gray-900" bg="bg-gray-100" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-gray-100 p-10 rounded-[3rem] shadow-xl shadow-gray-200/50">
                    <div className="flex items-center justify-between mb-10">
                        <div>
                            <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Revenue Growth</h3>
                            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Weekly financial distribution</p>
                        </div>
                        <select className="bg-gray-50 border border-gray-100 text-gray-500 font-bold text-xs rounded-xl px-4 py-2 outline-none focus:ring-2 ring-yellow-400/20 transition-all uppercase tracking-widest">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#EAB308" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#EAB308" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dy={10} />
                                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dx={-10} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '24px', backgroundColor: '#ffffff', border: '1px solid #f1f5f9', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#EAB308" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-gray-100 p-10 rounded-[3rem] shadow-xl shadow-gray-200/50 flex flex-col">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase italic mb-8">Asset Health</h3>
                    <div className="space-y-8 flex-1">
                        <div>
                            <div className="flex justify-between items-end mb-3">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fleet Utilization</span>
                                <span className="text-gray-900 font-black text-lg leading-none tracking-tighter">85%</span>
                            </div>
                            <div className="w-full bg-gray-50 h-3 rounded-full overflow-hidden border border-gray-100">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: '85%' }}
                                    transition={{ duration: 1, delay: 0.5 }}
                                    className="bg-yellow-400 h-full rounded-full shadow-[0_0_10px_rgba(250,204,21,0.5)]"
                                />
                            </div>
                        </div>

                        <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 space-y-6">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Quick Insights</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Cross-Branch</p>
                                    <p className="text-xl font-black text-gray-900 tracking-tighter">{stats?.crossBranchReturns || 0}</p>
                                </div>
                                <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Branch Efficiency</p>
                                    <p className="text-xl font-black text-gray-900 tracking-tighter">94%</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 mt-auto">
                            <button className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-lg active:scale-95">
                                Generate System Report
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Reviews Section */}
            <div className="bg-white border border-gray-100 p-10 rounded-[3rem] shadow-xl shadow-gray-200/50">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase italic">Recent Fleet Feedback</h3>
                        <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">Latest user reviews & ratings</p>
                    </div>
                    <button
                        onClick={() => navigate('/admin/reviews')}
                        className="text-[10px] font-black text-yellow-600 hover:text-yellow-700 uppercase tracking-widest transition-colors flex items-center gap-2"
                    >
                        View All Reviews
                        <ArrowUpRight className="w-3 h-3" />
                    </button>
                </div>

                {reviews.length === 0 ? (
                    <div className="py-12 text-center bg-gray-50 rounded-[2rem] border border-dashed border-gray-200">
                        <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">No recent reviews found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {reviews.map((review, i) => (
                            <motion.div
                                key={review._id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100 group hover:border-yellow-400/30 transition-all flex flex-col h-full"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex gap-0.5">
                                        {[1, 2, 3, 4, 5].map(s => (
                                            <Star key={s} className={`w-3 h-3 ${s <= (review.vehicleRating || review.driverRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                                        ))}
                                    </div>
                                    <span className="text-[8px] font-black text-gray-300 uppercase tracking-widest">{new Date(review.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xs font-bold text-gray-900 mb-2 truncate uppercase italic">{review.vehicle?.model || 'Trip Review'}</p>
                                <p className="text-[11px] text-gray-500 font-medium italic line-clamp-3 mb-4 leading-relaxed flex-1">
                                    "{review.generalFeedback || review.driverFeedback || 'No comment provided.'}"
                                </p>
                                <div className="pt-4 border-t border-gray-200 flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-[10px] font-black">
                                        {review.user?.name?.charAt(0) || 'U'}
                                    </div>
                                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest truncate">{review.user?.name || 'Anonymous'}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
