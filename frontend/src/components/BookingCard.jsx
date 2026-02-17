import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Clock, User, Sparkles } from 'lucide-react';
import { getBranches } from '../utils/api';

const BookingCard = ({ onGenerateFare }) => {
    const [formData, setFormData] = useState({
        pickup: '',
        drop: '',
        date: '',
        duration: 1,
        chauffeur: false,
        pickupBranch: '',
        returnBranch: '',
        startTime: '',
        endTime: '',
    });

    const [branches, setBranches] = React.useState([]);
    const [aiSuggestion, setAiSuggestion] = useState(null);
    const [errors, setErrors] = React.useState({});
    const [isLoading, setIsLoading] = useState(false);

    React.useEffect(() => {
        const fetchBranches = async () => {
            try {
                const data = await getBranches();
                setBranches(data);
                if (data.length > 0) {
                    setFormData(prev => ({
                        ...prev,
                        pickupBranch: data[0]._id,
                        returnBranch: data[0]._id
                    }));
                }
            } catch (error) {
                console.error('Error fetching branches:', error);
            }
        };
        fetchBranches();
    }, []);

    React.useEffect(() => {
        if (formData.pickupBranch && branches.length > 0) {
            const currentBranch = branches.find(b => b._id === formData.pickupBranch);

            if (currentBranch && formData.returnBranch && formData.returnBranch !== formData.pickupBranch) {
                const selectedReturn = branches.find(b => b._id === formData.returnBranch);
                setAiSuggestion({
                    branchName: selectedReturn?.branchName || 'Selected Branch',
                    fee: 250,
                    id: formData.returnBranch,
                    isWarning: true
                });
            } else {
                setAiSuggestion(null);
            }
        }
    }, [formData.pickupBranch, formData.returnBranch, branches]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.pickupBranch) newErrors.pickupBranch = 'Pickup branch is required';
        if (!formData.returnBranch) newErrors.returnBranch = 'Return branch is required';
        if (!formData.date) newErrors.date = 'Date is required';
        if (formData.duration < 1) newErrors.duration = 'Duration must be at least 1 day';

        if (formData.date && new Date(formData.date).getFullYear() > 2100) {
            newErrors.date = 'Invalid Year';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);

        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            if (onGenerateFare) {
                onGenerateFare(formData);
            }
        }, 800);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-3xl shadow-strong p-6 sm:p-8 max-w-4xl mx-auto"
        >
            <h2 className="text-2xl sm:text-3xl font-bold text-secondary mb-6">
                Plan Your Journey
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
                {/* Branches Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <MapPin className="w-4 h-4 text-primary" />
                            Pickup Branch
                        </label>
                        <select
                            name="pickupBranch"
                            value={formData.pickupBranch}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border-2 ${errors.pickupBranch ? 'border-red-500' : 'border-gray-200'} focus:border-primary focus:outline-none transition-colors bg-white`}
                        >
                            <option value="">Select Branch</option>
                            {branches.map(branch => (
                                <option key={branch._id} value={branch._id}>{branch.branchName} ({branch.city})</option>
                            ))}
                        </select>
                        {errors.pickupBranch && <p className="text-red-500 text-sm mt-1">{errors.pickupBranch}</p>}
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <MapPin className="w-4 h-4 text-red-500" />
                            Return Branch
                        </label>
                        <select
                            name="returnBranch"
                            value={formData.returnBranch}
                            onChange={handleChange}
                            className={`w-full px-4 py-3 rounded-xl border-2 ${errors.returnBranch ? 'border-red-500' : 'border-gray-200'} focus:border-primary focus:outline-none transition-colors bg-white`}
                        >
                            <option value="">Select Branch</option>
                            {branches.map(branch => (
                                <option key={branch._id} value={branch._id}>{branch.branchName} ({branch.city})</option>
                            ))}
                        </select>
                        {errors.returnBranch && <p className="text-red-500 text-sm mt-1">{errors.returnBranch}</p>}
                    </div>
                </div>

                {/* AI Suggestion */}
                {aiSuggestion && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center gap-3"
                    >
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-blue-900">
                                {aiSuggestion.isWarning ? 'Cross-branch Relocation Fee: ' : 'AI Suggested Return Branch: '}
                                {aiSuggestion.branchName} (₹{aiSuggestion.fee} extra fee)
                            </p>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, returnBranch: aiSuggestion.id }))}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                            >
                                Apply Suggestion
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Date and Duration Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Date */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Calendar className="w-4 h-4 text-primary" />
                            Journey Date
                        </label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            min={new Date().toISOString().split('T')[0]}
                            className={`w-full px-4 py-3 rounded-xl border-2 ${errors.date ? 'border-red-500' : 'border-gray-200'
                                } focus:border-primary focus:outline-none transition-colors`}
                        />
                        {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                    </div>

                    {/* Duration */}
                    <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                            <Clock className="w-4 h-4 text-primary" />
                            Duration (Days)
                        </label>
                        <input
                            type="number"
                            name="duration"
                            value={formData.duration}
                            onChange={handleChange}
                            min="1"
                            max="30"
                            className={`w-full px-4 py-3 rounded-xl border-2 ${errors.duration ? 'border-red-500' : 'border-gray-200'
                                } focus:border-primary focus:outline-none transition-colors`}
                        />
                        {errors.duration && <p className="text-red-500 text-sm mt-1">{errors.duration}</p>}
                    </div>
                </div>

                {/* Chauffeur Toggle */}
                <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-100">
                    <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-3">
                            <User className="w-5 h-5 text-primary" />
                            <div>
                                <p className="font-medium text-gray-900">Add Chauffeur</p>
                                <p className="text-sm text-gray-500">Professional driver included</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold text-primary">+₹500/day</span>
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    name="chauffeur"
                                    checked={formData.chauffeur}
                                    onChange={handleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-primary transition-colors"></div>
                                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                            </div>
                        </div>
                    </label>
                </div>

                {/* Submit Button */}
                <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ scale: isLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isLoading ? 1 : 0.98 }}
                    className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${isLoading
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-secondary hover:bg-secondary-light text-white shadow-medium'
                        }`}
                >
                    {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Processing...
                        </span>
                    ) : (
                        'Generate Fare Estimate'
                    )}
                </motion.button>
            </form>
        </motion.div>
    );
};

export default BookingCard;
