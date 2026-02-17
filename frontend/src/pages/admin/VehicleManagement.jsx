import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
    Plus,
    Edit,
    Trash2,
    Car,
    Fuel,
    Users,
    Search,
    Filter,
    X,
    Upload,
    Check,
    AlertCircle,
    Loader2,
    TrendingUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VehicleManagement = () => {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showRateCard, setShowRateCard] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const categories = ['All', 'Economy', 'Sedan', 'Premium Sedan', 'SUV'];

    // Form state
    const [formData, setFormData] = useState({
        model: '',
        type: 'Economy (Hatchback)',
        fuelType: 'Petrol',
        pricePerDay: '',
        isAvailable: true,
        image: '',
        features: []
    });

    useEffect(() => {
        fetchVehicles();
    }, []);

    const fetchVehicles = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/admin/vehicles`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            if (Array.isArray(res.data)) {
                setVehicles(res.data);
            } else {
                console.error('API returned non-array:', res.data);
                setVehicles([]);
            }
        } catch (err) {
            console.error('Error fetching vehicles:', err);
            setVehicles([]);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (vehicle = null) => {
        if (vehicle) {
            setEditingVehicle(vehicle);
            setFormData(vehicle);
        } else {
            setEditingVehicle(null);
            setFormData({
                model: '',
                type: 'Economy (Hatchback)',
                fuelType: 'Petrol',
                pricePerDay: '',
                isAvailable: true,
                image: '',
                features: []
            });
        }
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('adminToken');
            if (editingVehicle) {
                await axios.put(`${import.meta.env.VITE_API_BASE_URL}/api/admin/vehicles/${editingVehicle._id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/admin/vehicles`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            setShowModal(false);
            fetchVehicles();
        } catch (err) {
            console.error('Error saving vehicle:', err);
            alert('Failed to save vehicle: ' + (err.response?.data?.message || err.message));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/api/admin/vehicles/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchVehicles();
        } catch (err) {
            console.error('Error deleting vehicle:', err);
        }
    };

    const filteredVehicles = vehicles.filter(v => {
        const matchesSearch = v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.type.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || v.type.includes(selectedCategory);
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic">Fleet Control</h1>
                    <p className="text-gray-400 mt-2 font-bold text-xs uppercase tracking-widest">Manage your vehicle directory & status</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowRateCard(true)}
                        className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-900 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all shadow-sm"
                    >
                        <TrendingUp className="w-5 h-5 text-gray-400" />
                        Pricing Guidelines
                    </button>
                    <button
                        onClick={() => handleOpenModal()}
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all shadow-lg shadow-yellow-400/20 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Commission Asset
                    </button>
                    <button
                        onClick={async () => {
                            if (window.confirm('Activate all inactive drivers and vehicles?')) {
                                try {
                                    const token = localStorage.getItem('adminToken');
                                    await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/admin/activate-all`, {}, {
                                        headers: { Authorization: `Bearer ${token}` }
                                    });
                                    fetchVehicles();
                                    alert('All inactive assets activated.');
                                } catch (error) {
                                    alert('Error activating assets');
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

            {/* Filters and Search */}
            <div className="bg-white border border-gray-100 p-6 rounded-[2rem] shadow-xl shadow-gray-200/50">
                <div className="flex flex-wrap items-center gap-4 mb-6">
                    <div className="flex-1 min-w-[300px] relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-yellow-500 transition-all" />
                        <input
                            type="text"
                            placeholder="Search fleet metrics..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-[10px] font-black uppercase tracking-widest text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all placeholder:text-gray-300"
                        />
                    </div>
                </div>

                {/* Category Filters */}
                <div className="flex flex-wrap gap-2">
                    {categories.map(category => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === category
                                ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20'
                                : 'bg-gray-50 text-gray-400 hover:bg-gray-100 border border-gray-100'
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            {/* Vehicle Grid */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-yellow-400" />
                    <p className="text-gray-400 font-extrabold text-[10px] uppercase tracking-[0.3em] animate-pulse">Scanning Inventory...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    <AnimatePresence>
                        {filteredVehicles.map(vehicle => (
                            <motion.div
                                key={vehicle._id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="bg-white border border-gray-100 rounded-[2.5rem] overflow-hidden group shadow-xl shadow-gray-200/50 hover:border-yellow-400/50 transition-all duration-500 flex flex-col"
                            >
                                <div className="aspect-[16/10] overflow-hidden relative">
                                    <div className="absolute inset-0 bg-black/5 z-10 group-hover:bg-transparent transition-colors duration-500" />
                                    <img
                                        src={vehicle.image || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop'}
                                        alt={vehicle.model}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                    />
                                    <div className="absolute top-6 left-6 z-20">
                                        <div className="bg-white/90 backdrop-blur-md text-gray-900 text-[9px] uppercase font-black tracking-[0.2em] px-4 py-1.5 rounded-xl border border-white shadow-lg">
                                            {vehicle.type}
                                        </div>
                                    </div>
                                    <div className="absolute top-6 right-6 z-20">
                                        <div className={`w-3.5 h-3.5 rounded-full border-2 border-white ${vehicle.status === 'active' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' :
                                            vehicle.status === 'assigned' ? 'bg-yellow-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' :
                                                'bg-red-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'}`} />
                                    </div>
                                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/20 to-transparent z-10" />
                                </div>

                                <div className="p-8 relative z-20 -mt-2 flex-1 flex flex-col">
                                    <div className="flex justify-between items-end mb-6">
                                        <div>
                                            <h3 className="text-2xl font-black text-gray-900 tracking-tighter mb-1 uppercase italic">{vehicle.model}</h3>
                                            <div className="flex items-center gap-3">
                                                <span className="flex items-center gap-1.5 text-gray-400 text-[9px] font-black uppercase tracking-widest">
                                                    <Fuel className="w-3 h-3 text-yellow-500" /> {vehicle.fuelType}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1 leading-none">Standard Rate</p>
                                            <h4 className="text-xl font-black text-gray-900 tracking-tighter">₹{vehicle.pricePerDay}<span className="text-[10px] text-gray-400 italic">/km</span></h4>
                                        </div>
                                    </div>

                                    <div className="flex gap-3 pt-6 border-t border-gray-50 mt-auto">
                                        <button
                                            onClick={() => handleOpenModal(vehicle)}
                                            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gray-50 border border-gray-100 text-gray-400 hover:text-black hover:border-yellow-400/50 hover:bg-yellow-50 transition-all font-black text-[10px] uppercase tracking-widest"
                                        >
                                            <Edit className="w-4 h-4" />
                                            Update
                                        </button>
                                        <button
                                            onClick={() => handleDelete(vehicle._id)}
                                            className="w-14 items-center justify-center flex rounded-2xl border border-gray-100 bg-gray-50 text-gray-400 hover:text-red-500 hover:border-red-500/30 transition-all active:scale-95"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowModal(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white border border-gray-100 w-full max-w-2xl rounded-[3rem] shadow-2xl shadow-black/20 relative z-10 overflow-hidden"
                        >
                            <div className="p-10 border-b border-gray-50 flex items-center justify-between">
                                <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic">{editingVehicle ? 'Modify Asset' : 'New Commission'}</h2>
                                <button onClick={() => setShowModal(false)} className="p-3 hover:bg-gray-100 rounded-2xl text-gray-400 transition-all">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-10 space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Model Label</label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.model}
                                            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-gray-900 font-bold focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all"
                                            placeholder="e.g. Tesla Model S"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rate (₹/km)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.pricePerDay}
                                            onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-gray-900 font-bold focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all"
                                            placeholder="₹"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Category</label>
                                        <select
                                            value={formData.type}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-gray-900 font-bold focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all"
                                        >
                                            <option>Economy (Hatchback)</option>
                                            <option>Sedan / Standard</option>
                                            <option>Premium Sedan</option>
                                            <option>SUV / 7-Seater</option>
                                        </select>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Energy</label>
                                        <select
                                            value={formData.fuelType}
                                            onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-gray-900 font-bold focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all"
                                        >
                                            <option>Petrol</option>
                                            <option>Diesel</option>
                                            <option>Electric</option>
                                            <option>Hybrid</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Visual Data Source</label>
                                    <div className="relative">
                                        <Upload className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                                        <input
                                            type="text"
                                            value={formData.image}
                                            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 pl-14 pr-4 text-gray-900 font-bold focus:outline-none focus:ring-2 ring-yellow-400/20 transition-all"
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 bg-gray-50 p-5 rounded-2xl border border-gray-100">
                                    <div className={`w-12 h-6 rounded-full relative cursor-pointer transition-all duration-300 ${formData.isAvailable ? 'bg-yellow-400' : 'bg-gray-200'}`} onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}>
                                        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${formData.isAvailable ? 'left-7' : 'left-1'}`} />
                                    </div>
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Asset Active in Fleet</span>
                                </div>

                                <div className="flex justify-end gap-3 pt-6 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-8 py-4 rounded-2xl text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-all font-black text-[10px] uppercase tracking-widest"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="bg-black text-white px-12 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 flex items-center gap-2"
                                    >
                                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : (editingVehicle ? 'Update Protocol' : 'Deploy Asset')}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Rate Card Modal */}
            <AnimatePresence>
                {showRateCard && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowRateCard(false)}
                            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white border border-gray-100 w-full max-w-3xl rounded-[3rem] shadow-2xl shadow-black/20 relative z-10 overflow-hidden"
                        >
                            <div className="p-10 border-b border-gray-50 flex items-center justify-between">
                                <div>
                                    <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic">Vehicle Category Rates</h2>
                                    <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">Official Benchmark Pricing</p>
                                </div>
                                <button onClick={() => setShowRateCard(false)} className="p-3 hover:bg-gray-100 rounded-2xl text-gray-400 transition-all">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="p-10">
                                <div className="bg-gray-900 rounded-[2rem] overflow-hidden shadow-xl">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-800">
                                                <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Category</th>
                                                <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Base Fare (Per Day)</th>
                                                <th className="py-6 px-8 text-left text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Per-KM Rate</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800">
                                            {[
                                                { type: 'Economy (Hatchback)', base: '₹1,500 – ₹2,000', rate: '₹10 – ₹15' },
                                                { type: 'Sedan / Standard', base: '₹1,800 – ₹2,500', rate: '₹15 – ₹22' },
                                                { type: 'Premium Sedan', base: '₹2,500 – ₹3,500', rate: '₹25 – ₹40' },
                                                { type: 'SUV / 7-Seater', base: '₹3,000 – ₹4,000', rate: '₹18 – ₹28' }
                                            ].map((row, idx) => (
                                                <tr key={idx} className="group hover:bg-white/5 transition-colors">
                                                    <td className="py-6 px-8 text-sm font-bold text-gray-100">{row.type}</td>
                                                    <td className="py-6 px-8 text-sm font-bold text-yellow-400">{row.base}</td>
                                                    <td className="py-6 px-8 text-sm font-bold text-gray-100">{row.rate}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div >
    );
};

export default VehicleManagement;
