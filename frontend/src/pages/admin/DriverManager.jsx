import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit2, X, Search, Phone, User as UserIcon, Car as CarIcon, Loader2, Check } from 'lucide-react';
import { motion } from 'framer-motion';

const DriverManager = () => {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDriver, setEditingDriver] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        cabNumber: '',
        imageUrl: '',
        age: '',
        licenseNumber: '',
        experience: '',
        isAvailable: true
    });

    const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/admin/drivers`;
    const adminToken = JSON.parse(localStorage.getItem('adminInfo'))?.token;

    const fetchDrivers = async () => {
        try {
            console.log('Fetching drivers from:', API_URL);
            console.log('Admin token:', adminToken ? 'Present' : 'Missing');
            const res = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${adminToken}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            console.log('Drivers fetched successfully:', res.data);
            if (Array.isArray(res.data)) {
                setDrivers(res.data);
            } else {
                console.error('Expected an array but got:', typeof res.data);
                setDrivers([]);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching drivers:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrivers();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingDriver) {
                await axios.put(`${API_URL}/${editingDriver._id}`, formData, {
                    headers: {
                        Authorization: `Bearer ${adminToken}`,
                        'ngrok-skip-browser-warning': 'true'
                    }
                });
            } else {
                await axios.post(API_URL, formData, {
                    headers: {
                        Authorization: `Bearer ${adminToken}`,
                        'ngrok-skip-browser-warning': 'true'
                    }
                });
            }
            setShowModal(false);
            setEditingDriver(null);
            setFormData({ name: '', phone: '', cabNumber: '', imageUrl: '', age: '', licenseNumber: '', experience: '', isAvailable: true });
            fetchDrivers();
        } catch (error) {
            alert('Error saving driver: ' + error.response?.data?.message || error.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this driver?')) {
            try {
                await axios.delete(`${API_URL}/${id}`, {
                    headers: {
                        Authorization: `Bearer ${adminToken}`,
                        'ngrok-skip-browser-warning': 'true'
                    }
                });
                fetchDrivers();
            } catch (error) {
                console.error('Error deleting driver:', error);
            }
        }
    };

    const openEditModal = (driver) => {
        setEditingDriver(driver);
        setFormData({
            name: driver.name,
            phone: driver.phone,
            cabNumber: driver.cabNumber,
            imageUrl: driver.imageUrl || '',
            age: driver.age || '',
            licenseNumber: driver.licenseNumber || '',
            experience: driver.experience || '',
            isAvailable: driver.isAvailable
        });
        setShowModal(true);
    };

    const filteredDrivers = drivers.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.cabNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Driver Fleet</h1>
                    <p className="text-gray-400 mt-2 font-bold text-xs uppercase tracking-widest">Manage and monitor professional chauffeurs</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => { setEditingDriver(null); setFormData({ name: '', phone: '', cabNumber: '', imageUrl: '', age: '', licenseNumber: '', experience: '', isAvailable: true }); setShowModal(true); }}
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all shadow-lg shadow-yellow-400/20 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Register Driver
                    </button>
                    <button
                        onClick={async () => {
                            if (window.confirm('Activate all inactive drivers and vehicles?')) {
                                try {
                                    await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/admin/activate-all`, {}, {
                                        headers: {
                                            Authorization: `Bearer ${adminToken}`,
                                            'ngrok-skip-browser-warning': 'true'
                                        }
                                    });
                                    fetchDrivers();
                                    alert('All inactive personnel activated.');
                                } catch (error) {
                                    alert('Error activating personnel');
                                }
                            }
                        }}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                    >
                        <Check className="w-5 h-5" />
                        Activate All
                    </button>
                </div>
            </div>

            <div className="bg-white border border-gray-100 p-6 rounded-[2rem] shadow-xl shadow-gray-200/50 flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[300px] relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-yellow-500 transition-all" />
                    <input
                        type="text"
                        placeholder="Search personnel directory..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-[10px] font-black uppercase tracking-widest text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all placeholder:text-gray-300"
                    />
                </div>
            </div>

            {
                loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <Loader2 className="w-12 h-12 animate-spin text-yellow-400" />
                        <p className="text-gray-400 font-extrabold text-[10px] uppercase tracking-[0.3em] animate-pulse">Scanning Personnel...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredDrivers.map(driver => (
                            <div key={driver._id} className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-gray-200/50 border border-gray-100 hover:border-yellow-400/50 transition-all group relative flex flex-col">
                                <div className="flex items-start gap-6 mb-8">
                                    <div className="w-24 h-24 rounded-3xl overflow-hidden bg-gray-50 flex-shrink-0 border-4 border-white shadow-lg">
                                        {driver.imageUrl ? (
                                            <img src={driver.imageUrl} alt={driver.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <UserIcon size={40} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0 pt-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic truncate">{driver.name}</h3>
                                            <div className={`w-2.5 h-2.5 rounded-full ${driver.status === 'active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' :
                                                driver.status === 'assigned' ? 'bg-yellow-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' :
                                                    'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]'}`} />
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-400">
                                            <CarIcon size={12} className="text-yellow-500" />
                                            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{driver.cabNumber}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 flex-1">
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <Phone size={14} className="text-gray-400" />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">{driver.phone}</span>
                                        </div>
                                        <button className="text-[9px] font-black text-yellow-600 leading-none uppercase tracking-widest hover:underline">Support</button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
                                            <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest mb-1">Exp / Age</p>
                                            <p className="text-xs font-black text-gray-600 uppercase tracking-tighter">{driver.experience}Y / {driver.age}Y</p>
                                        </div>
                                        <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                                            <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest mb-1">License</p>
                                            <p className="text-xs font-black text-gray-600 uppercase tracking-tighter truncate">{driver.licenseNumber || 'Verified'}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-8 border-t border-gray-50 flex items-center justify-between gap-4">
                                    <button
                                        onClick={() => openEditModal(driver)}
                                        className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 hover:text-black hover:border-yellow-400/50 hover:bg-yellow-50 transition-all font-black text-[10px] uppercase tracking-widest"
                                    >
                                        <Edit2 size={14} />
                                        Modify Profiling
                                    </button>
                                    <button
                                        onClick={() => handleDelete(driver._id)}
                                        className="w-14 items-center justify-center flex py-4 rounded-2xl border border-gray-100 bg-gray-50 text-gray-400 hover:text-red-500 hover:border-red-500/30 transition-all active:scale-95"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
            }

            {
                showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="relative bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden border border-gray-100"
                        >
                            <div className="p-10 border-b border-gray-50 flex justify-between items-center">
                                <h2 className="text-3xl font-black tracking-tighter uppercase italic">{editingDriver ? 'Edit Driver' : 'Add New Driver'}</h2>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-black hover:bg-gray-100 p-3 rounded-2xl transition-all">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                                <div className="grid grid-cols-2 gap-8">
                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Full Personnel Name</label>
                                        <input
                                            type="text" required
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-1 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone Link</label>
                                        <input
                                            type="text" required
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-1 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Assigned Car #</label>
                                        <input
                                            type="text" required
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.cabNumber}
                                            onChange={(e) => setFormData({ ...formData, cabNumber: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Profile Visual URL</label>
                                        <input
                                            type="text"
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.imageUrl}
                                            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                            placeholder="https://..."
                                        />
                                    </div>
                                    <div className="col-span-1 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Chronological Age</label>
                                        <input
                                            type="number"
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.age}
                                            onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-1 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Exp (Years)</label>
                                        <input
                                            type="number"
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.experience}
                                            onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Official License #</label>
                                        <input
                                            type="text"
                                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:bg-white focus:ring-2 ring-yellow-400/20 focus:outline-none transition-all font-bold"
                                            value={formData.licenseNumber}
                                            onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="w-full py-5 bg-black text-white rounded-2xl font-black uppercase tracking-widest hover:bg-gray-900 transition-all shadow-xl active:scale-95 transform mt-4 italic">
                                    {editingDriver ? 'Update Personnel File' : 'Register Authority'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )
            }
        </div >
    );
};

export default DriverManager;
