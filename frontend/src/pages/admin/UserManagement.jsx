import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Users,
    Mail,
    Phone,
    Calendar,
    BarChart3,
    Loader2,
    Search,
    UserCircle,
    History,
    MoreHorizontal,
    ExternalLink,
    Shield,
    Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserManagement = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('all');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('adminToken');
            if (!token) {
                navigate('/admin/login');
                return;
            }
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/users`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            console.log('API Response:', res.data); // Debug log

            if (Array.isArray(res.data)) {
                setUsers(res.data);
            } else {
                console.error('API returned non-array:', res.data);
                setError('API returned invalid data format');
                setUsers([]);
            }
        } catch (err) {
            console.error('Error fetching users:', err);
            setError(err.message || 'Failed to fetch users');
            if (err.response && err.response.status === 401) {
                navigate('/admin/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter(u => {
        const name = u.name || '';
        const email = u.email || '';
        const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = selectedRole === 'all' || u.role === selectedRole;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="space-y-8">
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm font-bold">
                    Error: {error}
                </div>
            )}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">User Directory</h1>
                    <p className="text-gray-400 mt-2 font-bold text-xs uppercase tracking-widest">Manage customer accounts and access levels (Total: {users.length})</p>
                </div>
                <div className="flex -space-x-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-gray-100 shadow-lg" />
                    ))}
                    <div className="w-12 h-12 rounded-full border-4 border-white bg-yellow-400 flex items-center justify-center text-[10px] font-black text-black shadow-lg uppercase tracking-widest">
                        +{users.length}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    <div className="bg-white border border-gray-100 p-8 rounded-[2.5rem] shadow-xl shadow-gray-200/50">
                        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Total Customers</h3>
                        <div className="flex items-end gap-3">
                            <h2 className="text-6xl font-black text-gray-900 tracking-tighter italic">{users.length}</h2>
                            <span className="text-emerald-500 text-[10px] font-black bg-emerald-50 px-3 py-1 rounded-full mb-3 uppercase tracking-widest shadow-sm">+12%</span>
                        </div>
                        <p className="text-gray-400 text-[10px] font-bold mt-6 leading-relaxed uppercase tracking-wide">Active customer accounts registered in the database across all regions.</p>
                    </div>

                    <div className="bg-black border border-gray-900 p-8 rounded-[2.5rem] relative overflow-hidden shadow-2xl">
                        <div className="relative z-10">
                            <Shield className="w-10 h-10 text-yellow-400 mb-6" />
                            <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-2">Security Override</h3>
                            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-8">Manage global user permissions.</p>
                            <button className="w-full py-4 bg-yellow-400 hover:bg-yellow-500 text-black rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-lg active:scale-95">
                                Protocol Settings
                            </button>
                        </div>
                        <div className="absolute -right-8 -bottom-8 opacity-10 rotate-12">
                            <Shield className="w-48 h-48 text-white" />
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-white border border-gray-100 rounded-[2.5rem] flex flex-col shadow-xl shadow-gray-200/50 overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row items-center gap-6 bg-white">
                        <div className="relative flex-1 group w-full">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-yellow-500 transition-all" />
                            <input
                                type="text"
                                placeholder="Locate user by name or email alias..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-5 pl-14 pr-6 text-[10px] font-black uppercase tracking-widest text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all placeholder:text-gray-300"
                            />
                        </div>
                        <div className="flex items-center gap-2 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 w-full md:w-auto overflow-x-auto no-scrollbar">
                            {['all', 'user', 'staff', 'driver', 'admin'].map(role => (
                                <button
                                    key={role}
                                    onClick={() => setSelectedRole(role)}
                                    className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedRole === role
                                        ? 'bg-white text-black shadow-sm'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {role === 'all' ? 'Everyone' : role === 'user' ? 'Customers' : role}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-y-auto max-h-[600px] custom-scrollbar">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 sticky top-0 z-10">
                                <tr>
                                    <th className="px-10 py-6 text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">User Identity</th>
                                    <th className="px-8 py-6 text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">Booking Activity</th>
                                    <th className="px-8 py-6 text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">Registration</th>
                                    <th className="px-8 py-6 text-[9px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100 text-right"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="py-24 text-center">
                                            <Loader2 className="w-10 h-10 animate-spin text-yellow-500 mx-auto" />
                                        </td>
                                    </tr>
                                ) : filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="py-12 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">
                                            No users found matching your search.
                                        </td>
                                    </tr>
                                ) : filteredUsers.map(user => (
                                    <tr key={user._id} className="hover:bg-gray-50/50 transition-all group">
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl bg-gray-100 border border-gray-50 flex items-center justify-center text-yellow-600 font-black text-xl group-hover:bg-yellow-400 group-hover:text-black transition-all shadow-sm">
                                                    {(user.name || '?').charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-black text-gray-900 uppercase italic tracking-tighter">{user.name || 'Unknown User'}</p>
                                                        <div className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${user.role === 'admin' ? 'bg-black text-white border-black' :
                                                            user.role === 'staff' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                                user.role === 'driver' ? 'bg-yellow-50 text-yellow-600 border-yellow-100' :
                                                                    'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                            }`}>
                                                            {user.role}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Mail className="w-3 h-3 text-gray-400" />
                                                        <span className="text-[10px] font-bold text-gray-400 tracking-wide">{user.email || 'No Email'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-black text-gray-900">{user.bookingCount || 0}</span>
                                                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Total Bookings</span>
                                                </div>
                                                {user.activeTrip && (
                                                    <div className="bg-yellow-50 border border-yellow-100 px-3 py-1.5 rounded-lg flex items-center gap-2 w-fit">
                                                        <Clock className="w-3 h-3 text-yellow-600 animate-pulse" />
                                                        <span className="text-[9px] text-yellow-700 font-black uppercase tracking-widest">Active Trip</span>
                                                    </div>
                                                )}
                                                {user.lastBooking ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-1.5 h-1.5 rounded-full ${user.lastBooking.status === 'completed' ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`} />
                                                        <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wide">
                                                            Last: {new Date(user.lastBooking.date).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[9px] text-gray-300 font-bold uppercase tracking-widest italic">No activity recorded</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-2.5 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                                                <Calendar className="w-3.5 h-3.5 text-gray-300" />
                                                {new Date(user.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-10 py-6 text-right">
                                            <button className="p-3 hover:bg-gray-100 rounded-xl text-gray-300 hover:text-black transition-all">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
