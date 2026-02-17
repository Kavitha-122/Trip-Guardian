import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useBooking } from '../../context/BookingContext';
import { Car, MapPin, Navigation, Calendar, Clock, ArrowRight, Loader2, Fuel, Star, History, LayoutDashboard, XCircle } from 'lucide-react';
import TripGuardianChatbot from '../../components/TripGuardianChatbot';

const InvoiceModal = ({ isOpen, onClose, booking }) => {
    if (!booking) return null;
    const { fareBreakdown, totalPrice, vehicle } = booking;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-200 h-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="p-10">
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic">Invoice</h2>
                            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">Booking ID: {booking._id}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-black text-gray-900 uppercase tracking-tighter">Trip Guardian AI</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Digital Receipt</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-8 pb-8 border-b border-gray-100">
                            <div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Customer Details</p>
                                <p className="text-sm font-black text-gray-900">{booking.customerName}</p>
                                <p className="text-[11px] font-medium text-gray-500">{booking.customerPhone}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Vehicle Details</p>
                                <p className="text-sm font-black text-gray-900 uppercase italic">{vehicle?.model || 'Elite Fleet'}</p>
                                <p className="text-[11px] font-medium text-gray-500 uppercase">{booking.rideType}</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Fare Breakdown</p>
                            <div className="space-y-3 bg-gray-50 p-6 rounded-3xl">
                                <div className="flex justify-between text-sm font-medium text-gray-600">
                                    <span>Base Fare ({booking.days} days)</span>
                                    <span>₹{fareBreakdown?.baseFare || 0}</span>
                                </div>
                                {fareBreakdown?.distanceCharge > 0 && (
                                    <div className="flex justify-between text-sm font-medium text-gray-600">
                                        <span>Distance Charges</span>
                                        <span>₹{fareBreakdown.distanceCharge}</span>
                                    </div>
                                )}
                                {fareBreakdown?.driverAllowance > 0 && (
                                    <div className="flex justify-between text-sm font-medium text-gray-600">
                                        <span>Chauffeur Allowance</span>
                                        <span>₹{fareBreakdown.driverAllowance}</span>
                                    </div>
                                )}
                                {fareBreakdown?.relocationFee > 0 && (
                                    <div className="flex justify-between text-sm font-medium text-gray-600">
                                        <span>Cross-Branch Fee</span>
                                        <span>₹{fareBreakdown.relocationFee}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm font-medium text-gray-600">
                                    <span>Tax (GST 5%)</span>
                                    <span>₹{fareBreakdown?.taxAmount || 0}</span>
                                </div>
                                <div className="pt-4 border-t border-gray-200 flex justify-between">
                                    <span className="text-base font-black text-gray-900 uppercase">Total Amount</span>
                                    <span className="text-xl font-black text-yellow-600 tracking-tighter">₹{totalPrice?.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <button onClick={onClose} className="w-full mt-10 py-5 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl active:scale-[0.98]">
                        Close Invoice
                    </button>
                </div>
            </div>
        </div>
    );
};

const PaymentModal = ({ isOpen, onClose, booking, onPaymentSuccess }) => {
    const [step, setStep] = useState('method'); // 'method', 'scanner', 'processing', 'success'
    const [method, setMethod] = useState('');
    const [processing, setProcessing] = useState(false);

    if (!booking) return null;

    const handleMethodSelect = (m) => {
        setMethod(m);
        if (m === 'PhonePe') {
            setStep('scanner');
        } else {
            handleFinalPayment(m);
        }
    };

    const handleFinalPayment = async (selectedMethod) => {
        setStep('processing');
        setProcessing(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${booking._id}/pay`, {
                paymentMethod: selectedMethod || method,
                paymentDetails: { timestamp: new Date(), simulated: true }
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Simulate processing time for realism
            setTimeout(() => {
                setProcessing(false);
                setStep('success');
                setTimeout(() => {
                    onPaymentSuccess();
                    onClose();
                    setStep('method'); // Reset for next time
                }, 2500);
            }, 2000);

        } catch (err) {
            console.error('Payment failed:', err);
            alert('Payment failed. Please try again.');
            setStep('method');
            setProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-xl" />
            <div className="bg-white w-full max-w-md rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.3)] relative z-10 overflow-hidden animate-in fade-in zoom-in duration-300">

                {step === 'method' && (
                    <div className="p-10 text-center">
                        <div className="w-20 h-20 bg-yellow-100 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-3">
                            <Clock className="w-10 h-10 text-yellow-600" />
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic mb-2">Checkout</h3>
                        <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-8">Amount Due: <span className="text-gray-900">₹{booking.totalPrice?.toLocaleString()}</span></p>

                        <div className="grid grid-cols-1 gap-3 mb-8">
                            {['PhonePe', 'Google Pay', 'Paytm', 'Card', 'Cash'].map((m) => (
                                <button
                                    key={m}
                                    onClick={() => handleMethodSelect(m)}
                                    className="group relative flex items-center justify-between p-5 rounded-2xl bg-gray-50 hover:bg-yellow-50 border-2 border-transparent hover:border-yellow-200 transition-all active:scale-[0.98]"
                                >
                                    <span className="font-black text-xs uppercase tracking-widest text-gray-500 group-hover:text-gray-900 transition-colors">{m}</span>
                                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-yellow-600 transition-colors" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 'scanner' && (
                    <div className="p-0 text-center bg-[#6739B7] text-white">
                        <div className="p-8 pb-4 flex items-center justify-between">
                            <button onClick={() => setStep('method')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                <ArrowRight className="w-5 h-5 rotate-180" />
                            </button>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                                    <div className="w-4 h-4 bg-[#6739B7] rounded-sm" />
                                </div>
                                <span className="font-black tracking-tighter text-xl italic uppercase">PhonePe</span>
                            </div>
                            <div className="w-9" /> {/* Spacer */}
                        </div>

                        <div className="px-10 py-6 space-y-6">
                            <div className="relative mx-auto w-64 h-64 bg-white/10 rounded-[2rem] p-4 border-2 border-white/20 overflow-hidden group cursor-pointer" onClick={() => handleFinalPayment('PhonePe')}>
                                {/* Corner Accents */}
                                <div className="absolute top-6 left-6 w-10 h-10 border-t-4 border-l-4 border-white rounded-tl-xl" />
                                <div className="absolute top-6 right-6 w-10 h-10 border-t-4 border-r-4 border-white rounded-tr-xl" />
                                <div className="absolute bottom-6 left-6 w-10 h-10 border-b-4 border-l-4 border-white rounded-bl-xl" />
                                <div className="absolute bottom-6 right-6 w-10 h-10 border-b-4 border-r-4 border-white rounded-br-xl" />

                                {/* Scanning Line Animation */}
                                <div className="absolute left-6 right-6 h-1 bg-white/40 shadow-[0_0_15px_rgba(255,255,255,0.8)] rounded-full animate-scan" />

                                <div className="w-full h-full bg-white rounded-2xl flex items-center justify-center">
                                    <img
                                        src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PhonePe-Payment-TripGuardian"
                                        alt="PhonePe QR"
                                        className="w-40 h-40 opacity-80"
                                    />
                                </div>

                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                    <span className="font-black text-[10px] uppercase tracking-[0.2em]">Click to Scan</span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <p className="text-xl font-black tracking-tighter">₹{booking.totalPrice?.toLocaleString()}</p>
                                <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.2em]">Scan QR to Complete Payment</p>
                            </div>

                            <div className="pb-8">
                                <div className="flex justify-center gap-1.5">
                                    <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce" />
                                    <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce delay-75" />
                                    <div className="w-1.5 h-1.5 bg-white/40 rounded-full animate-bounce delay-150" />
                                </div>
                                <p className="mt-4 text-[9px] font-black uppercase tracking-[0.3em] opacity-40">Trip Guardian Fleet ID: {booking._id.slice(-8)}</p>
                            </div>
                        </div>
                    </div>
                )}

                {step === 'processing' && (
                    <div className="p-16 text-center space-y-8 animate-in fade-in zoom-in duration-500">
                        <div className="relative w-24 h-24 mx-auto">
                            <div className="absolute inset-0 border-4 border-gray-100 rounded-full" />
                            <div className="absolute inset-0 border-4 border-yellow-400 rounded-full border-t-transparent animate-spin" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Securely Processing</h3>
                            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-2">{method} Authentication...</p>
                        </div>
                    </div>
                )}

                {step === 'success' && (
                    <div className="p-16 text-center space-y-8 animate-in fade-in zoom-in duration-500">
                        <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-green-500/40 animate-success-scale">
                            <Star className="w-12 h-12 text-white fill-current" />
                        </div>
                        <div>
                            <h3 className="text-3xl font-black text-gray-900 tracking-tighter uppercase italic">Payment Done!</h3>
                            <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-2">Trip ID: {booking._id.slice(-8)} is now fully paid</p>
                        </div>
                        <div className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 rounded-2xl">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Transaction Success</span>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

const RateCardModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                onClick={onClose}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <div className="bg-white border border-gray-100 w-full max-w-2xl rounded-[2.5rem] shadow-2xl shadow-black/20 relative z-10 overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Tariff Card</h2>
                        <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">Standard Rental Rates (2025)</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-all">
                        <span className="text-xl">×</span>
                    </button>
                </div>

                <div className="p-8">
                    <div className="bg-gray-900 rounded-[1.5rem] overflow-hidden shadow-lg">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-800">
                                    <th className="py-4 px-6 text-left text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Category</th>
                                    <th className="py-4 px-6 text-left text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Base Fare / Day</th>
                                    <th className="py-4 px-6 text-left text-[9px] font-black uppercase tracking-[0.2em] text-gray-400">Per-KM Rate</th>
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
                                        <td className="py-4 px-6 text-xs font-bold text-gray-100">{row.type}</td>
                                        <td className="py-4 px-6 text-xs font-bold text-yellow-400">{row.base}</td>
                                        <td className="py-4 px-6 text-xs font-bold text-gray-100">{row.rate}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="mt-4 text-[10px] text-gray-400 font-medium text-center">
                        * Final prices may vary based on fuel prices, season, and vehicle availability.
                    </p>
                </div>
            </div>
        </div>
    );
};

const RatingModal = ({ isOpen, onClose, bookingId, driverRequired, onRatingSuccess }) => {
    const [vehicleRating, setVehicleRating] = useState(0);
    const [driverRating, setDriverRating] = useState(0);
    const [hoverVehicle, setHoverVehicle] = useState(0);
    const [hoverDriver, setHoverDriver] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        if (vehicleRating === 0) return alert('Please rate the vehicle');
        if (driverRequired && driverRating === 0) return alert('Please rate the driver');

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${bookingId}/rate`, {
                vehicleRating,
                driverRating: driverRequired ? driverRating : undefined,
                feedback
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            onRatingSuccess();
            onClose();
        } catch (err) {
            console.error('Rating error:', err);
            alert('Failed to submit rating: ' + (err.response?.data?.message || err.message));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div onClick={onClose} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden animate-in fade-in zoom-in duration-200 h-auto max-h-[90vh] overflow-y-auto custom-scrollbar">
                <div className="p-8 text-center space-y-8">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />
                    </div>

                    <div>
                        <h3 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic">Trip Feedback</h3>
                        <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">Help us improve your experience</p>
                    </div>

                    {/* Vehicle Rating */}
                    <div className="space-y-3">
                        <p className="text-xs font-black uppercase tracking-widest text-gray-500">Rate the Vehicle</p>
                        <div className="flex justify-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={`v-${star}`}
                                    onMouseEnter={() => setHoverVehicle(star)}
                                    onMouseLeave={() => setHoverVehicle(0)}
                                    onClick={() => setVehicleRating(star)}
                                    className="transition-transform active:scale-90"
                                >
                                    <Star
                                        className={`w-8 h-8 ${star <= (hoverVehicle || vehicleRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Driver Rating - Conditional */}
                    {driverRequired && (
                        <div className="space-y-3 pt-4 border-t border-gray-100">
                            <p className="text-xs font-black uppercase tracking-widest text-gray-500">Rate the Chauffeur</p>
                            <div className="flex justify-center gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={`d-${star}`}
                                        onMouseEnter={() => setHoverDriver(star)}
                                        onMouseLeave={() => setHoverDriver(0)}
                                        onClick={() => setDriverRating(star)}
                                        className="transition-transform active:scale-90"
                                    >
                                        <Star
                                            className={`w-8 h-8 ${star <= (hoverDriver || driverRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <textarea
                        placeholder="Additional comments (optional)..."
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        className="w-full h-24 p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm resize-none"
                    />

                    <div className="flex gap-4">
                        <button onClick={onClose} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-colors">Cancel</button>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting || vehicleRating === 0 || (driverRequired && driverRating === 0)}
                            className="flex-1 py-4 bg-yellow-400 text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-yellow-500 transition-colors disabled:opacity-50"
                        >
                            {submitting ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Submit Review'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const UserDashboard = () => {
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        if (userInfo?.role === 'staff') navigate('/staff-dashboard');
        else if (userInfo?.role === 'driver') navigate('/driver-dashboard');
    }, [userInfo, navigate]);

    const { setSelectedCab, setTripDetails, reset } = useBooking();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('book'); // 'book' or 'history'

    // History State
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    // Booking Form State
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerAddress, setCustomerAddress] = useState('');
    const [pickup, setPickup] = useState('');
    const [destination, setDestination] = useState('');
    const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
    const [returnDate, setReturnDate] = useState('');
    const [chauffeur, setChauffeur] = useState(false);
    const [rentalDays, setRentalDays] = useState(1);

    const [pickupSuggestions, setPickupSuggestions] = useState([]);
    const [destSuggestions, setDestSuggestions] = useState([]);
    const [estimatedKmPerDay, setEstimatedKmPerDay] = useState(100);
    const [showRateCard, setShowRateCard] = useState(false);

    // Branch Selection State
    const [branches, setBranches] = useState([]);
    const [pickupBranch, setPickupBranch] = useState('');
    const [returnBranch, setReturnBranch] = useState('');
    const [aiRecommendation, setAiRecommendation] = useState(null);

    const [selectedCategory, setSelectedCategory] = useState('All');
    const categories = ['All', 'Economy', 'Premium', 'SUV', 'Luxury'];

    // Rating State
    const [ratingModal, setRatingModal] = useState({ isOpen: false, bookingId: null, driverRequired: false });
    const [invoiceModal, setInvoiceModal] = useState({ isOpen: false, booking: null });
    const [paymentModal, setPaymentModal] = useState({ isOpen: false, booking: null });

    useEffect(() => {
        fetchVehicles();
        fetchBranches();
        if (activeTab === 'history') {
            fetchHistory();
        }
        reset();
    }, [activeTab]);

    const fetchBranches = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/branches`, {
                headers: { 'ngrok-skip-browser-warning': 'true' }
            });
            if (Array.isArray(res.data)) {
                setBranches(res.data);
            } else {
                console.error('Invalid branches data format:', res.data);
                setBranches([]);
            }
        } catch (err) {
            console.error('Error fetching branches:', err);
        }
    };

    // Relocation Fee Logic
    useEffect(() => {
        if (pickupBranch && returnBranch && pickupBranch !== returnBranch) {
            const returnBranchData = branches.find(b => b._id === returnBranch);
            setAiRecommendation({
                branch: returnBranchData?.branchName,
                fee: 250,
                isFee: true
            });
        } else {
            setAiRecommendation(null);
        }
    }, [pickupBranch, returnBranch, branches]);

    useEffect(() => {
        if (pickupDate && returnDate) {
            const start = new Date(pickupDate);
            const end = new Date(returnDate);

            const diff = end - start;
            const daysFloat = diff / (1000 * 60 * 60 * 24);
            const days = Math.ceil(daysFloat);

            setRentalDays(days > 0 ? days : 1);
        }
    }, [pickupDate, returnDate]);

    const handlePickupDateChange = (e) => {
        const newDate = e.target.value;
        setPickupDate(newDate);

        // Auto-adjust return date if it becomes before pickup date
        if (returnDate && newDate > returnDate) {
            setReturnDate(newDate);
        }
    };


    const handleRatingSuccess = () => {
        fetchHistory();
    };

    const handleCancel = async (bookingId) => {
        if (!window.confirm("Are you sure you want to cancel this trip? This action cannot be undone.")) return;

        try {
            const token = localStorage.getItem('token');
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/${bookingId}/cancel`, {}, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            alert('Trip cancelled successfully.');
            fetchHistory(); // Refresh list
        } catch (err) {
            console.error('Cancellation failed:', err);
            alert(err.response?.data?.message || 'Failed to cancel trip');
        }
    };

    const fetchVehicles = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/vehicles`, {
                headers: { 'ngrok-skip-browser-warning': 'true' }
            });
            if (Array.isArray(res.data)) {
                setVehicles(res.data);
            } else {
                console.error('Invalid vehicles data format:', res.data);
                setVehicles([]);
            }
        } catch (err) {
            console.error('Error fetching vehicles:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async () => {
        setHistoryLoading(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/my-bookings/all`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'ngrok-skip-browser-warning': 'true'
                }
            });
            if (Array.isArray(res.data)) {
                setHistory(res.data);
            } else {
                console.error('Invalid history data format:', res.data);
                setHistory([]);
            }
        } catch (err) {
            console.error('Error fetching history:', err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const popularLocations = [
        'Connaught Place, New Delhi',
        'India Gate, New Delhi',
        'Aerocity, New Delhi',
        'Gurgaon Sector 29',
        'Noida Sector 18',
        'Rajiv Chowk Metro Station'
    ];

    const handleLocationSelect = (location, type) => {
        if (type === 'pickup') {
            setPickup(location);
            setPickupSuggestions([]);
        } else {
            setDestination(location);
            setDestSuggestions([]);
        }
    };

    const handlePickupChange = (e) => {
        const value = e.target.value;
        setPickup(value);
        if (value.length > 2) {
            const filtered = popularLocations.filter(loc =>
                loc.toLowerCase().includes(value.toLowerCase())
            );
            setPickupSuggestions(filtered.slice(0, 5));
        } else {
            setPickupSuggestions([]);
        }
    };

    const handleDestChange = (e) => {
        const value = e.target.value;
        setDestination(value);
        if (value.length > 2) {
            const filtered = popularLocations.filter(loc =>
                loc.toLowerCase().includes(value.toLowerCase())
            );
            setDestSuggestions(filtered.slice(0, 5));
        } else {
            setDestSuggestions([]);
        }
    };

    const rideMap = {
        Economy: { id: 'economy', baseFare: 40, perKmRate: 10, surgePercent: 0.05 },
        Premium: { id: 'premium', baseFare: 120, perKmRate: 14, surgePercent: 0.08 },
        SUV: { id: 'suv', baseFare: 180, perKmRate: 16, surgePercent: 0.12 },
        Luxury: { id: 'luxury', baseFare: 220, perKmRate: 18, surgePercent: 0.1 },
    };

    const handleVehicleSelect = (vehicle) => {
        if (!customerName || !customerPhone || !customerAddress || !pickupBranch || !returnBranch || !pickupDate || !returnDate) {
            alert('Please fill in all required Customer and Trip details first.');
            return;
        }

        // Validate Dates (prevent 5-digit years)
        const startYear = new Date(pickupDate).getFullYear();
        const endYear = new Date(returnDate).getFullYear();
        if (startYear > 2100 || endYear > 2100) {
            alert("Invalid Date: Year must be before 2100");
            return;
        }

        const startDateTime = `${pickupDate}T10:00:00`;
        const endDateTime = `${returnDate}T10:00:00`;

        // Calculate estimated KM (total)
        const totalEstimatedKm = rentalDays * estimatedKmPerDay;

        setSelectedCab({
            ...vehicle,
            rideType: 'rental',
            baseFare: vehicle.pricePerDay || 2000,
            perKmRate: vehicle.perKmRate || 12,
            surgePercent: 0,
        });

        const pickupBranchData = branches.find(b => b._id === pickupBranch);
        const returnBranchData = branches.find(b => b._id === returnBranch);

        setTripDetails({
            customerName,
            customerPhone,
            customerAddress,
            pickupLocation: pickupBranchData?.branchName || '',
            returnLocation: returnBranchData?.branchName || '',
            pickupBranchId: pickupBranch,
            returnBranchId: returnBranch,
            rentalStartTime: startDateTime,
            rentalEndTime: endDateTime,
            numberOfDays: rentalDays,
            estimatedKmPerDay: Number(estimatedKmPerDay),
            totalEstimatedKm,
            driverRequired: chauffeur,
            notes: '',
            rideType: 'rental'
        });

        navigate('/fare-breakdown');
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-[#f8f9fb]">
                <Loader2 className="w-12 h-12 animate-spin text-yellow-500 mb-4" />
                <p className="text-gray-500 font-medium">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f8f9fb]">
            {/* Unified Header */}
            <div className="bg-white shadow-sm border-b sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Dashboard</h1>
                        <p className="text-gray-500 text-sm">Welcome back to Trip Guardian AI</p>
                    </div>

                    {/* Tabs */}
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                        <button
                            onClick={() => setActiveTab('book')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'book'
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <LayoutDashboard className="w-4 h-4" />
                            Book Ride
                        </button>
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === 'history'
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            <History className="w-4 h-4" />
                            My Trips
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* BOOKING TAB CONTENT */}
                {activeTab === 'book' && (
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Left Panel - Form */}
                        <div className="lg:w-1/3">
                            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-6 space-y-6 sticky top-28">
                                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <Navigation className="w-5 h-5 text-yellow-500" />
                                    Where can we take you?
                                </h2>

                                <div className="space-y-4">
                                    {/* Customer Details */}
                                    <div className="space-y-3 pb-4 border-b border-gray-100">
                                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Customer Details</h3>
                                        <input
                                            type="text"
                                            placeholder="Customer Name"
                                            value={customerName}
                                            onChange={(e) => setCustomerName(e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                                        />
                                        <input
                                            type="tel"
                                            placeholder="Phone Number"
                                            value={customerPhone}
                                            onChange={(e) => setCustomerPhone(e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Address"
                                            value={customerAddress}
                                            onChange={(e) => setCustomerAddress(e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                                        />
                                    </div>

                                    {/* Branch Selection */}
                                    <div className="space-y-3 pb-4 border-b border-gray-100">
                                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Branch Selection</h3>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Pickup Branch</label>
                                            <select
                                                value={pickupBranch}
                                                onChange={(e) => setPickupBranch(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                                            >
                                                <option value="">Select Pickup Branch</option>
                                                {branches.map(branch => (
                                                    <option key={branch._id} value={branch._id}>
                                                        {branch.branchName} - {branch.city}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Return Branch</label>
                                            <select
                                                value={returnBranch}
                                                onChange={(e) => setReturnBranch(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                                            >
                                                <option value="">Select Return Branch</option>
                                                {branches.map(branch => (
                                                    <option key={branch._id} value={branch._id}>
                                                        {branch.branchName} - {branch.city}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {aiRecommendation && (
                                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-start gap-2">
                                                <div className="text-yellow-600 mt-0.5">⚠️</div>
                                                <div>
                                                    <p className="text-xs font-bold text-yellow-900">Cross-branch Return:</p>
                                                    <p className="text-xs text-yellow-800 mt-1">
                                                        Returning to {aiRecommendation.branch} incurs a ₹{aiRecommendation.fee} relocation fee.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Schedule */}
                                    <div className="space-y-3">
                                        <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Rental Period</h3>
                                        <div className="grid grid-cols-1 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Starts At</label>
                                                <input
                                                    type="date"
                                                    value={pickupDate}
                                                    onChange={handlePickupDateChange}
                                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 text-sm"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Ends At</label>
                                                <input
                                                    type="date"
                                                    value={returnDate}
                                                    onChange={(e) => setReturnDate(e.target.value)}
                                                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 text-sm"
                                                />
                                            </div>
                                        </div>
                                        <div className="pt-2">
                                            <div className="flex flex-col gap-3">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="flex flex-col gap-1.5">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Days</label>
                                                        <input
                                                            type="number"
                                                            readOnly
                                                            value={rentalDays}
                                                            className="w-full px-4 py-3 bg-gray-100 border-none rounded-xl font-black text-gray-900 text-sm"
                                                        />
                                                    </div>
                                                    <div className="flex flex-col gap-1.5">
                                                        <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Est. KM / Day</label>
                                                        <input
                                                            type="number"
                                                            min="10"
                                                            value={estimatedKmPerDay}
                                                            onChange={(e) => setEstimatedKmPerDay(e.target.value)}
                                                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl font-black text-gray-900 text-sm focus:ring-2 focus:ring-yellow-400"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex justify-between items-center px-2">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Trip Distance</span>
                                                    <span className="text-sm font-black text-gray-900">{rentalDays * estimatedKmPerDay} KM</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Chauffeur Toggle */}
                                        <div className="pt-2">
                                            <button
                                                onClick={() => setChauffeur(!chauffeur)}
                                                className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${chauffeur
                                                    ? 'border-yellow-400 bg-yellow-50/50 shadow-md shadow-yellow-100'
                                                    : 'border-gray-100 bg-gray-50/30 hover:border-gray-200'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-xl transition-colors ${chauffeur ? 'bg-yellow-400 text-black' : 'bg-gray-100 text-gray-400'}`}>
                                                        <Star className={`w-4 h-4 ${chauffeur ? 'fill-black' : ''}`} />
                                                    </div>
                                                    <div className="text-left">
                                                        <p className={`text-xs font-black uppercase tracking-widest ${chauffeur ? 'text-yellow-700' : 'text-gray-500'}`}>Professional Chauffeur</p>
                                                        <p className="text-[10px] font-bold text-gray-400 mt-0.5">Mandatory for rentals + ₹500/day</p>
                                                    </div>
                                                </div>
                                                <div className={`w-10 h-6 rounded-full p-1 transition-colors ${chauffeur ? 'bg-yellow-400' : 'bg-gray-200'}`}>
                                                    <div className={`w-4 h-4 rounded-full bg-white transition-transform ${chauffeur ? 'translate-x-4' : 'translate-x-0'} shadow-sm`} />
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Panel - Vehicle Grid */}
                        <div className="lg:w-2/3">
                            <div className="mb-6">
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Available Rides</h2>
                                <p className="text-gray-500 font-medium">Select a strategy suitable for your journey</p>
                            </div>

                            {/* Category Filters */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                                <div className="flex flex-wrap gap-2">
                                    {categories.map(category => (
                                        <button
                                            key={category}
                                            onClick={() => setSelectedCategory(category)}
                                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === category
                                                ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20'
                                                : 'bg-white text-gray-400 hover:bg-gray-50 border border-gray-100'
                                                }`}
                                        >
                                            {category}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setShowRateCard(true)}
                                    className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-yellow-600 flex items-center gap-1.5 transition-colors px-3 py-2 hover:bg-yellow-50 rounded-lg"
                                >
                                    <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[8px]">i</span>
                                    View Rate Card
                                </button>
                            </div>

                            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                                {vehicles.filter(v => selectedCategory === 'All' || v.type.includes(selectedCategory)).length === 0 ? (
                                    <div className="col-span-full py-12 text-center bg-white rounded-[2.5rem] shadow-sm border border-gray-100">
                                        <Car className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                        <h3 className="text-lg font-bold text-gray-900">No Vehicles Available</h3>
                                        <p className="text-gray-500 mt-2">Please try again later or contact support.</p>
                                    </div>
                                ) : (
                                    vehicles
                                        .filter(v => selectedCategory === 'All' || v.type.includes(selectedCategory))
                                        .map((v) => (
                                            <div
                                                key={v._id}
                                                className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/40 overflow-hidden border border-gray-50 group hover:-translate-y-1 transition duration-300"
                                            >
                                                <div className="relative h-48 bg-gray-50 overflow-hidden">
                                                    <img
                                                        src={v.image}
                                                        alt={v.model}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                    <div className="absolute top-4 left-4 px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg bg-black/80 backdrop-blur-md text-yellow-300 border border-white/10">
                                                        {v.type}
                                                    </div>
                                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-lg flex items-center gap-1.5 shadow-sm">
                                                        <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                                                        <span className="text-xs font-black text-gray-900">{v.rating || '4.8'}</span>
                                                    </div>
                                                </div>

                                                <div className="p-6 space-y-4">
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <h3 className="text-xl font-black text-gray-900 tracking-tight group-hover:text-yellow-600 transition-colors uppercase">{v.model}</h3>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <Fuel className="w-3.5 h-3.5 text-gray-400" />
                                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{v.fuelType}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="flex flex-col">
                                                                <span className="text-xl font-black text-gray-900 tracking-tighter">₹{v.pricePerDay}</span>
                                                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">per KM</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <button
                                                        onClick={() => handleVehicleSelect(v)}
                                                        disabled={!customerName || !customerPhone || !customerAddress || !pickupBranch || !returnBranch || !pickupDate || !returnDate}
                                                        className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest transition flex items-center justify-center gap-2 text-xs shadow-lg active:scale-95 ${customerName && customerPhone && customerAddress && pickupBranch && returnBranch && pickupDate && returnDate
                                                            ? 'bg-yellow-400 text-black hover:bg-yellow-350 shadow-yellow-400/20'
                                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                                                            }`}
                                                    >
                                                        {customerName && customerPhone && customerAddress && pickupBranch && returnBranch && pickupDate && returnDate ? (
                                                            <>
                                                                Select {v.model}
                                                                <ArrowRight className="w-4 h-4" />
                                                            </>
                                                        ) : (
                                                            'Enter Details'
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* HISTORY TAB CONTENT */}
                {activeTab === 'history' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8">
                            <h2 className="text-2xl font-black text-gray-900 mb-6">Your Journey History</h2>

                            {historyLoading ? (
                                <div className="flex justify-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-yellow-500" />
                                </div>
                            ) : history.length === 0 ? (
                                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                    <Car className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                                    <h3 className="text-gray-900 font-bold">No trips found</h3>
                                    <p className="text-sm text-gray-500 mt-1">Book your first ride to verify history.</p>
                                    <button
                                        onClick={() => setActiveTab('book')}
                                        className="mt-4 text-sm font-bold text-yellow-600 hover:text-yellow-700"
                                    >
                                        Go to Booking
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {history.map((trip) => (
                                        <div key={trip._id} className="bg-gray-50 p-6 rounded-2xl flex flex-col md:flex-row items-center gap-6 border border-gray-100 hover:border-yellow-200 transition-colors">
                                            {/* Date Box */}
                                            <div className="flex-shrink-0 flex flex-col items-center justify-center w-full md:w-20 h-20 bg-white rounded-xl shadow-sm">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{new Date(trip.date).toLocaleString('default', { month: 'short' })}</span>
                                                <span className="text-xl font-black text-gray-900">{new Date(trip.date).getDate()}</span>
                                            </div>

                                            {/* Trip Details */}
                                            <div className="flex-grow w-full space-y-4 md:space-y-0 md:grid md:grid-cols-2 gap-6">

                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                                        <span className="font-black text-gray-900 truncate">{trip.pickupLocation}</span>
                                                    </div>
                                                    <div className="pl-1 text-gray-300 text-xs">|</div>
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                                                        <span className="font-bold text-gray-500 truncate">Returns to Pickup Point</span>
                                                    </div>
                                                    {trip.numberOfDays && (
                                                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mt-1">
                                                            {trip.numberOfDays} Day(s) • {trip.totalEstimatedKm} KM Est.
                                                            {trip.driverRequired && ' • Chauffeur Driven'}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between md:justify-end gap-6">
                                                    <div className="text-right">
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total</p>
                                                        <p className="text-lg font-black text-gray-900">₹{trip.totalPrice?.toLocaleString()}</p>
                                                    </div>
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className="flex flex-col items-end gap-1">
                                                            <span className={`inline-flex px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${trip.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                                                                trip.status === 'cancelled' ? 'bg-red-100 text-red-700 border-red-200' :
                                                                    trip.status === 'ongoing' ? 'bg-indigo-100 text-indigo-700 border-indigo-200 animate-pulse' :
                                                                        'bg-blue-100 text-blue-700 border-blue-200'
                                                                }`}>
                                                                {trip.status === 'ongoing' ? 'Trip Started' : (trip.status || 'Scheduled')}
                                                            </span>
                                                            {trip.status === 'completed' && (
                                                                <span className={`text-[9px] font-black uppercase tracking-tight ${trip.paymentStatus === 'paid' ? 'text-green-500' : 'text-red-500'}`}>
                                                                    {trip.paymentStatus === 'paid' ? '● Paid' : '● Payment Pending'}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {(trip.status === 'booked' || trip.status === 'pending') && (
                                                            <button
                                                                onClick={() => handleCancel(trip._id)}
                                                                className="flex items-center gap-1.5 text-[10px] font-black text-red-500 hover:text-red-700 uppercase tracking-widest bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg border border-red-100 transition-colors mt-1"
                                                            >
                                                                <XCircle size={12} />
                                                                Cancel
                                                            </button>
                                                        )}
                                                        {trip.status === 'completed' && (
                                                            <div className="flex flex-col gap-2 w-full">
                                                                <button
                                                                    onClick={() => setInvoiceModal({ isOpen: true, booking: trip })}
                                                                    className="flex items-center justify-center gap-1.5 text-[9px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest bg-blue-50 px-3 py-2 rounded-lg border border-blue-100 transition-colors"
                                                                >
                                                                    View Invoice
                                                                </button>
                                                                {trip.paymentStatus !== 'paid' && (
                                                                    <button
                                                                        onClick={() => setPaymentModal({ isOpen: true, booking: trip })}
                                                                        className="flex items-center justify-center gap-1.5 text-[9px] font-black text-white bg-yellow-500 hover:bg-yellow-600 uppercase tracking-widest px-3 py-2 rounded-lg shadow-sm transition-colors"
                                                                    >
                                                                        Pay Now
                                                                    </button>
                                                                )}
                                                                {!trip.vehicleRating && (
                                                                    <button
                                                                        onClick={() => setRatingModal({ isOpen: true, bookingId: trip._id, driverRequired: trip.driverRequired })}
                                                                        className="flex items-center justify-center gap-1.5 text-[9px] font-black text-yellow-600 hover:text-yellow-700 uppercase tracking-widest"
                                                                    >
                                                                        <Star size={10} />
                                                                        Rate Trip
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                        {trip.vehicleRating && (
                                                            <div className="flex flex-col items-center">
                                                                <div className="flex items-center gap-1 text-yellow-500">
                                                                    {[...Array(trip.vehicleRating)].map((_, i) => <Star key={`v-${i}`} size={10} className="fill-current" />)}
                                                                </div>
                                                                <span className="text-[9px] text-gray-400 font-bold uppercase">Rated</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <TripGuardianChatbot />

            <RateCardModal isOpen={showRateCard} onClose={() => setShowRateCard(false)} />
            <RatingModal
                isOpen={ratingModal.isOpen}
                bookingId={ratingModal.bookingId}
                driverRequired={ratingModal.driverRequired}
                onClose={() => setRatingModal(prev => ({ ...prev, isOpen: false }))}
                onRatingSuccess={handleRatingSuccess}
            />
            <InvoiceModal
                isOpen={invoiceModal.isOpen}
                booking={invoiceModal.booking}
                onClose={() => setInvoiceModal({ isOpen: false, booking: null })}
            />
            <PaymentModal
                isOpen={paymentModal.isOpen}
                booking={paymentModal.booking}
                onClose={() => setPaymentModal({ isOpen: false, booking: null })}
                onPaymentSuccess={() => fetchHistory()}
            />
        </div>
    );
};

export default UserDashboard;
