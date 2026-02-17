import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Users, Loader2 } from 'lucide-react';
import { calculateFare } from '../utils/api';

const BookingForm = ({ onFareCalculated }) => {
    // Initialize defaults: Start = Now + 1hr, End = Now + 1hr + 1day
    const now = new Date();
    now.setMinutes(now.getMinutes() + 60 - (now.getMinutes() % 60)); // Round up to next hour
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const formatDate = (date) => date.toISOString().split('T')[0];

    const [formData, setFormData] = useState({
        pickupLocation: '',
        rentalStartTime: formatDate(now),
        rentalEndTime: formatDate(tomorrow),
        estimatedKmPerDay: 100, // Default 100
        driverRequired: true,
        notes: '',
        rideType: 'rental'
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [days, setDays] = useState(1);

    // Calculate days whenever start/end time changes
    React.useEffect(() => {
        if (formData.rentalStartTime && formData.rentalEndTime) {
            const start = new Date(formData.rentalStartTime);
            const end = new Date(formData.rentalEndTime);
            const diffTime = end - start;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDays(diffDays > 0 ? diffDays : 1);
        }
    }, [formData.rentalStartTime, formData.rentalEndTime]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.pickupLocation) {
            setError('Please enter pickup location');
            return;
        }

        if (!formData.rentalStartTime || !formData.rentalEndTime) {
            setError('Please select both start and end dates');
            return;
        }

        const start = new Date(formData.rentalStartTime);
        const end = new Date(formData.rentalEndTime);
        if (end < start) {
            setError('Rental end date cannot be before start date');
            return;
        }

        if (start.getFullYear() > 2100 || end.getFullYear() > 2100) {
            setError('Invalid Date: Year must be before 2100');
            return;
        }

        setLoading(true);

        try {
            // “For rental bookings, the system assumes that the vehicle must be returned to the same pickup location.
            // Pricing is calculated based on rental duration, estimated kilometers per day, fuel cost, driver allowance, and applicable taxes, rather than point-to-point distance.”
            const payload = {
                ...formData,
                days,
                numberOfDays: days,
                withDriver: formData.driverRequired,
                totalEstimatedKm: formData.estimatedKmPerDay * days
            };

            const response = await calculateFare(payload);

            if (onFareCalculated) {
                onFareCalculated(response);
            }
        } catch (err) {
            setError(err.message || 'Failed to calculate fare. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div id="booking-section" className="section bg-gray-50">
            <div className="container-custom">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-3xl mx-auto"
                >
                    <div className="text-center mb-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                            Chauffeur-Driven Rental
                        </h2>
                        <p className="text-gray-600 text-lg">
                            Experience premium comfort with our day-based rental service.
                        </p>
                    </div>

                    <div className="card shadow-strong">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Pickup Location */}
                            <div>
                                <label className="input-label">
                                    <MapPin size={16} className="inline mr-1" />
                                    Pickup Location (Vehicle must be returned here)
                                </label>
                                <input
                                    type="text"
                                    name="pickupLocation"
                                    value={formData.pickupLocation}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Mumbai Airporat"
                                    className="input-field"
                                    required
                                />
                                <p className="text-xs text-primary mt-1 font-medium italic">
                                    Note: Vehicle must be returned to the same pickup location.
                                </p>
                            </div>

                            {/* Start and End Date/Time */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <label className="input-label">
                                    <Calendar size={16} className="inline mr-1" />
                                    Rental Start Date
                                </label>
                                <input
                                    type="date"
                                    name="rentalStartTime"
                                    value={formData.rentalStartTime}
                                    onChange={handleInputChange}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="input-field"
                                    required
                                />

                                <label className="input-label">
                                    <Calendar size={16} className="inline mr-1" />
                                    Rental End Date
                                </label>
                                <input
                                    type="date"
                                    name="rentalEndTime"
                                    value={formData.rentalEndTime}
                                    onChange={handleInputChange}
                                    className="input-field"
                                    required
                                />
                            </div>

                            {/* KM per Day and Auto-Calculated Days */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="input-label">
                                        Estimated KM per Day
                                    </label>
                                    <select
                                        name="estimatedKmPerDay"
                                        value={formData.estimatedKmPerDay}
                                        onChange={handleInputChange}
                                        className="input-field"
                                    >
                                        <option value={100}>100 KM / Day</option>
                                        <option value={200}>200 KM / Day</option>
                                        <option value={300}>300 KM / Day</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="input-label opacity-70">
                                        Total Rental Duration
                                    </label>
                                    <div className="input-field bg-gray-50 flex items-center justify-between font-bold text-gray-700">
                                        <span>{days} {days === 1 ? 'Day' : 'Days'}</span>
                                        <span className="text-xs text-gray-500 font-normal">Auto-calculated</span>
                                    </div>
                                </div>
                            </div>

                            {/* Chauffeur Toggle */}
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div>
                                    <label className="font-semibold text-gray-900 flex items-center gap-2">
                                        <Users size={20} className="text-primary" />
                                        Include Professional Chauffeur
                                    </label>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Mandatory for chauffeur-driven model
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-semibold text-primary">
                                        +₹500/day
                                    </span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            name="driverRequired"
                                            checked={formData.driverRequired}
                                            onChange={handleInputChange}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                    </label>
                                </div>
                            </div>

                            {/* Notes / Trip Plan */}
                            <div>
                                <label className="input-label">
                                    Trip Plan / Optional Notes
                                </label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Visiting Lonavala for a weekend trip..."
                                    className="input-field min-h-[100px]"
                                />
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-700 text-sm font-medium">{error}</p>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn btn-primary text-lg py-4 shadow-lg hover:shadow-primary/20 transition-all"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin mr-2" size={24} />
                                        Calculating Rental Fare...
                                    </>
                                ) : (
                                    'Get Fare Estimate'
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default BookingForm;
