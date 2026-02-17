import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useBooking } from '../context/BookingContext';
import { Loader2, Fuel, Star } from 'lucide-react';

const rideMap = {
    Economy: { id: 'economy', baseFare: 40, perKmRate: 10, surgePercent: 0.05 },
    Premium: { id: 'premium', baseFare: 120, perKmRate: 14, surgePercent: 0.08 },
    SUV: { id: 'suv', baseFare: 180, perKmRate: 16, surgePercent: 0.12 },
    Luxury: { id: 'luxury', baseFare: 220, perKmRate: 18, surgePercent: 0.1 },
};

const CabSelection = () => {
    const navigate = useNavigate();
    const { setSelectedCab, tripDetails } = useBooking();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!tripDetails) {
            navigate('/rent-cab');
            return;
        }
        fetchVehicles();
    }, [tripDetails, navigate]);

    const fetchVehicles = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/vehicles`);
            setVehicles(res.data);
        } catch (err) {
            console.error('Error fetching vehicles:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (vehicle) => {
        // Use the rates from the vehicle data itself, with sensible fallbacks
        setSelectedCab({
            ...vehicle,
            rideType: 'rental', // Force rental type for this flow
            baseFare: vehicle.pricePerDay || 2000,
            perKmRate: vehicle.perKmRate || 12,
            surgePercent: 0, // No surge for rentals by default
        });
        navigate('/fare-breakdown');
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                <p className="text-slate-400 font-medium">Loading premium fleet...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-black text-slate-800 tracking-tight">Choose a Ride</h1>
                <p className="text-slate-500 mt-2 font-medium">Select a cab type to continue.</p>
            </div>

            {vehicles.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-20 text-center shadow-sm">
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">No Vehicles Available</h2>
                    <p className="text-slate-500">The fleet is currently offline for maintenance. Please check back later.</p>
                </div>
            ) : (
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
                    {vehicles.map((v) => (
                        <div key={v._id} className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden hover:border-slate-300 transition-all duration-300 group shadow-sm hover:shadow-md">
                            <div className="relative h-56 bg-slate-100 overflow-hidden">
                                <img src={v.image} alt={v.model} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                <div className="absolute top-6 left-6 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-xl bg-white/90 backdrop-blur-md text-slate-900 border border-slate-200 shadow-sm">
                                    {v.type}
                                </div>
                            </div>
                            <div className="p-8 space-y-6">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{v.model}</h3>
                                        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-1">{v.fuelType}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-slate-900 tracking-tighter">₹{v.pricePerDay}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">per KM</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-50 border border-slate-100 p-4 rounded-2xl">
                                    <span className="flex items-center gap-2"><Fuel className="w-4 h-4 text-blue-500" /> {v.fuelType}</span>
                                    <span className="w-px h-4 bg-slate-200" />
                                    <span className="flex items-center gap-2"><Star className="w-4 h-4 text-yellow-500" /> {v.rating || '4.5'}</span>
                                </div>
                                <button
                                    onClick={() => handleSelect(v)}
                                    className="w-full py-4 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-95 text-xs"
                                >
                                    Select Strategy
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CabSelection;
