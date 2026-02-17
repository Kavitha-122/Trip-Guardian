import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { ArrowLeft } from 'lucide-react';

const TripDetails = () => {
  const navigate = useNavigate();
  const { selectedCab, setTripDetails } = useBooking();

  // Check if cab is selected, else redirect
  useEffect(() => {
    if (!selectedCab) {
      navigate('/rent-cab');
    }
  }, [selectedCab, navigate]);

  const [formData, setFormData] = useState({
    pickup: '',
    drop: '',
    date: '',
    time: '',
    withDriver: false,
    customerName: '',
    customerPhone: '',
    customerAddress: ''
  });

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setTripDetails({
      pickup: formData.pickup,
      drop: formData.drop,
      date: formData.date,
      time: formData.time,
      chauffeur: formData.withDriver,
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      customerAddress: formData.customerAddress
    });
    navigate('/fare-breakdown');
  };

  if (!selectedCab) return null;

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <button
        onClick={() => navigate('/rent-cab')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-8 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span className="text-sm font-bold uppercase tracking-widest">Back to Fleet</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          <div className="px-10 pt-10 pb-6">
            <p className="text-xs font-semibold text-yellow-500 uppercase tracking-wider mb-2">Step 2 of 3</p>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Trip Details</h1>
            <p className="text-gray-500 mt-2">Enter your pickup info and personal details.</p>
          </div>

          <form onSubmit={handleBookingSubmit} className="px-10 pb-10 space-y-6">
            {/* Personal Info */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Customer Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Address</label>
                <textarea
                  value={formData.customerAddress}
                  onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                  placeholder="Enter your full address"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium resize-none h-24"
                  required
                />
              </div>
            </div>

            {/* Trip Info */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest">Journey Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Pickup Location</label>
                  <input
                    type="text"
                    value={formData.pickup}
                    onChange={(e) => setFormData({ ...formData, pickup: e.target.value })}
                    placeholder="From"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Drop Location</label>
                  <input
                    type="text"
                    value={formData.drop}
                    onChange={(e) => setFormData({ ...formData, drop: e.target.value })}
                    placeholder="To"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium"
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">Time</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 transition-all font-medium"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Chauffeur */}
            <div className="pt-4 border-t border-gray-100">
              <label className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors group">
                <input
                  type="checkbox"
                  checked={formData.withDriver}
                  onChange={(e) => setFormData({ ...formData, withDriver: e.target.checked })}
                  className="w-5 h-5 text-yellow-500 border-gray-300 rounded focus:ring-yellow-400"
                />
                <div>
                  <p className="font-bold text-gray-900">Professional Chauffeur</p>
                  <p className="text-xs text-gray-500">+₹500 per trip. Includes a verified, top-rated driver.</p>
                </div>
              </label>
            </div>

            <button
              type="submit"
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold uppercase tracking-widest py-4 rounded-xl transition-all shadow-lg shadow-yellow-400/20 active:scale-95"
            >
              Review Fare
            </button>
          </form>
        </div>

        {/* Selected Car Preview */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-[2rem] p-6 shadow-lg shadow-gray-200/30 border border-gray-100 sticky top-24">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Selected Vehicle</h3>
            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <img src={selectedCab.image} alt={selectedCab.model} className="w-full h-32 object-cover object-center rounded-xl" />
            </div>
            <h4 className="text-xl font-black text-gray-900">{selectedCab.model}</h4>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">{selectedCab.formattedType || selectedCab.type}</p>

            <div className="space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase">Rate/Km</span>
                <span className="text-sm font-black text-gray-900">₹{selectedCab.perKmRate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs font-bold text-gray-500 uppercase">Base Fare</span>
                <span className="text-sm font-black text-gray-900">₹{selectedCab.baseFare}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetails;
