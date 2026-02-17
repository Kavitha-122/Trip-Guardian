import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Booking = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const car = location.state?.car || {};
    const ride = location.state?.ride;

    const [form, setForm] = useState({
        pickup: location.state?.pickup || '',
        drop: location.state?.drop || '',
        date: '',
        time: '',
        days: 1,
        withDriver: false
    });
    const [estimate, setEstimate] = useState(null);
    const [loading, setLoading] = useState(false);
    const [bookingResult, setBookingResult] = useState(null);

    useEffect(() => {
        if (!car.id && !ride) navigate('/');
    }, [car, ride, navigate]);

    const handleCalculate = async () => {
        try {
            if (!form.pickup || !form.drop) {
                alert("Please enter pickup and drop locations.");
                return;
            }

            setLoading(true);

            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/rides/calculate-fare`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    pickupLocation: form.pickup,
                    dropLocation: form.drop,
                    rideType: ride?.rideType || car?.type || 'economy',
                    baseFare: ride?.baseFare || car.priceDay || 100,
                    perKmRate: ride?.perKmRate || 18,
                    surgePercent: ride?.surgePercent || 0,
                    chauffeur: form.withDriver
                })
            });

            const data = await response.json();

            setLoading(false);

            if (response.status >= 400) {
                console.error('Fare estimate error:', data);
                alert(data.message || data.error || "Estimation failed");
                return;
            }

            setEstimate(data);
        } catch (error) {
            setLoading(false);
            console.error("Estimation failed", error);
            alert("Could not fetch estimate. Server might be down.");
        }
    };

    const handleConfirm = async () => {
        if (!estimate) return;
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userInfo._id,
                    rideType: ride?.rideType || car?.type || 'economy',
                    pickupLocation: form.pickup,
                    dropoffLocation: form.drop,
                    date: form.date,
                    time: form.time,
                    distance: estimate.distanceKm || estimate.googleDistanceKm,
                    fareBreakdown: estimate.fareBreakdown,
                    totalFare: estimate.total,
                })
            });
            const data = await response.json();
            if (response.status >= 400) {
                console.error('Booking confirm error:', data);
                alert(data.message || data.error || "Booking failed");
                return;
            }
            setBookingResult(data);
        } catch (error) {
            console.error('Booking confirm failed', error);
            alert('Could not confirm booking.');
        }
    };

    if (bookingResult) {
        return (
            <div className="bg-[#f8f9fb] min-h-screen py-10">
                <div className="max-w-3xl mx-auto px-4 space-y-6">
                    <div className="bg-white rounded-2xl shadow-md p-6">
                        <p className="text-xs uppercase tracking-[0.2em] text-yellow-500 mb-2">Trip Guardian AI</p>
                        <h2 className="text-2xl font-bold text-gray-900">Your ride has been booked successfully</h2>
                        <p className="text-gray-600 mt-2">Status: Scheduled</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">Driver Details</h3>
                        {bookingResult.driver ? (
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-full bg-gray-100 overflow-hidden">
                                    {bookingResult.driver.imageUrl ? (
                                        <img src={bookingResult.driver.imageUrl} alt={bookingResult.driver.name} className="w-full h-full object-cover" />
                                    ) : null}
                                </div>
                                <div>
                                    <p className="text-lg font-semibold text-gray-900">{bookingResult.driver.name}</p>
                                    <p className="text-sm text-gray-600">Cab: {bookingResult.driver.cabNumber || '—'}</p>
                                    <p className="text-sm text-gray-600">Phone: {bookingResult.driver.phone || '—'}</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-600">Driver assignment pending.</p>
                        )}
                    </div>

                    <button
                        onClick={() => navigate(`/track/${bookingResult.booking?._id || 'live'}`)}
                        className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:-translate-y-0.5 transition transform shadow"
                    >
                        Go to Live Tracking
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-[#f8f9fb] min-h-screen py-10">
            <div className="max-w-6xl mx-auto px-4">
                <div className="mb-8">
                    <p className="text-xs uppercase tracking-[0.2em] text-yellow-500">Trip Guardian AI</p>
                    <h2 className="text-3xl font-bold text-gray-900">Complete Your Booking</h2>
                    <p className="text-gray-600 mt-2">Confirm details and review your transparent fare breakdown.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Left: Car / Ride Details */}
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                        <div className="h-56 bg-gray-50">
                            <img
                                src={car.image || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=800&q=80'}
                                alt={car.model || 'Selected Cab'}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="text-2xl font-semibold text-gray-900">{car.model || ride?.rideType || 'Selected Ride'}</h3>
                                    <p className="text-sm text-gray-500">{car.brand || ride?.rideType}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-bold text-gray-900">₹{car.priceDay || ride?.baseFare || 100}</p>
                                    <p className="text-xs text-gray-500">base fare</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="text-center bg-gray-50 rounded-xl py-3">
                                    <div className="text-lg">⛽</div>
                                    <p className="text-sm text-gray-700">{car.fuel || 'Fuel efficient'}</p>
                                </div>
                                <div className="text-center bg-gray-50 rounded-xl py-3">
                                    <div className="text-lg">💺</div>
                                    <p className="text-sm text-gray-700">{car.seats ? `${car.seats} Seats` : 'Comfort seating'}</p>
                                </div>
                                <div className="text-center bg-gray-50 rounded-xl py-3">
                                    <div className="text-lg">🚀</div>
                                    <p className="text-sm text-gray-700">{car.mileage || 'Great mileage'}</p>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4">
                                <p className="text-sm text-gray-700 font-semibold">Transparent AI fare with distance auto-calculated.</p>
                            </div>
                        </div>
                    </div>

                    {/* Right: Booking Form */}
                    <div className="bg-white rounded-2xl shadow-md p-6 space-y-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-semibold text-gray-900">Trip Details</h3>
                            {loading && <div className="text-sm text-yellow-600">Calculating...</div>}
                        </div>

                        <div className="grid gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-800">Pickup Location</label>
                                <input
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:ring-2 focus:ring-yellow-400 focus:outline-none"
                                    type="text"
                                    placeholder="e.g. MG Road"
                                    value={form.pickup}
                                    onChange={e => setForm({ ...form, pickup: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-800">Drop Location</label>
                                <input
                                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:ring-2 focus:ring-yellow-400 focus:outline-none"
                                    type="text"
                                    placeholder="Enter valid address"
                                    value={form.drop}
                                    onChange={e => setForm({ ...form, drop: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-800">Date</label>
                                    <input
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:ring-2 focus:ring-yellow-400 focus:outline-none"
                                        type="date"
                                        value={form.date}
                                        onChange={e => setForm({ ...form, date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-800">Time</label>
                                    <input
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:ring-2 focus:ring-yellow-400 focus:outline-none"
                                        type="time"
                                        value={form.time}
                                        onChange={e => setForm({ ...form, time: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-800">Duration (Days)</label>
                                    <input
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 focus:ring-2 focus:ring-yellow-400 focus:outline-none"
                                        type="number"
                                        min="1"
                                        max="30"
                                        value={form.days}
                                        onChange={e => setForm({ ...form, days: Number(e.target.value) })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-800">Distance (auto)</label>
                                    <input
                                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-800 bg-gray-50"
                                        type="text"
                                        value={estimate ? `${estimate.distanceKm || estimate.googleDistanceKm} km` : 'Auto-calculated'}
                                        readOnly
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 border border-gray-100">
                                <div>
                                    <p className="text-sm font-semibold text-gray-800">Add Chauffeur</p>
                                    <p className="text-xs text-gray-500">Driver Allowance: ₹500/day</p>
                                </div>
                                <label className="inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={form.withDriver}
                                        onChange={e => setForm({ ...form, withDriver: e.target.checked })}
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-yellow-400 rounded-full peer peer-checked:bg-yellow-400 relative transition-all">
                                        <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow transform transition-all peer-checked:translate-x-5" />
                                    </div>
                                </label>
                            </div>
                        </div>

                        {!estimate ? (
                            <button
                                onClick={handleCalculate}
                                disabled={loading}
                                className="w-full py-3 rounded-xl bg-yellow-400 text-black font-semibold hover:-translate-y-0.5 transition transform shadow disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Calculating...' : 'Generate AI Fare Estimate'}
                            </button>
                        ) : (
                            <div className="space-y-4 animate-fadeIn">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-lg font-semibold text-gray-900">Fare Breakdown</h4>
                                    <span className="text-xs px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">AI Estimated</span>
                                </div>

                                <div className="bg-gray-50 rounded-2xl border border-gray-100 divide-y divide-gray-100">
                                    <div className="flex justify-between px-4 py-3 text-sm text-gray-700">
                                        <span>Base Fare</span>
                                        <span className="font-medium">₹{estimate.fareBreakdown.baseFare}</span>
                                    </div>
                                    <div className="flex justify-between px-4 py-3 text-sm text-gray-700">
                                        <span>
                                            Distance Charge
                                            <span className="block text-xs text-gray-500">{estimate.distanceKm || estimate.googleDistanceKm} km × ₹{ride?.perKmRate || 18}/km</span>
                                        </span>
                                        <span className="font-medium">₹{estimate.fareBreakdown.distanceCharge}</span>
                                    </div>
                                    <div className="flex justify-between px-4 py-3 text-sm text-gray-700">
                                        <span>Fuel Charge</span>
                                        <span className="font-medium">₹{estimate.fareBreakdown.fuelCharge}</span>
                                    </div>
                                    {estimate.fareBreakdown.driverAllowance > 0 && (
                                        <div className="flex justify-between px-4 py-3 text-sm text-gray-700">
                                            <span>Driver Allowance</span>
                                            <span className="font-medium">₹{estimate.fareBreakdown.driverAllowance}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between px-4 py-3 text-sm text-gray-700">
                                        <span>Tax (18%)</span>
                                        <span className="font-medium">₹{estimate.fareBreakdown.tax}</span>
                                    </div>
                                    <div className="flex justify-between px-4 py-4 bg-yellow-50 text-gray-900 rounded-b-2xl">
                                        <span className="font-semibold">Total Estimate</span>
                                        <span className="text-xl font-bold">₹{estimate.total}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setEstimate(null)}
                                        className="w-full py-3 rounded-xl bg-gray-100 text-gray-800 font-semibold hover:bg-gray-200 transition"
                                    >
                                        Recalculate
                                    </button>
                                    <button
                                        onClick={handleConfirm}
                                        className="w-full py-3 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition"
                                    >
                                        Confirm Booking
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Booking;
