import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useBooking } from '../context/BookingContext';
import { Car, MapPin, Navigation, Calendar, Clock, ArrowRight, Loader2, Fuel, Star } from 'lucide-react';

const CabBooking = () => {
  const navigate = useNavigate();
  const { setSelectedCab, setTripDetails, reset } = useBooking();
  const [isMounted, setIsMounted] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
  const [pickupTime, setPickupTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  const [returnDate, setReturnDate] = useState('');
  const [returnTime, setReturnTime] = useState('');
  const [chauffeur, setChauffeur] = useState(false);

  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);

  useEffect(() => {
    setIsMounted(true);
    fetchVehicles();
    reset(); // Clear previous selection
  }, []);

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
    if (!customerName || !customerPhone || !customerAddress || !pickup || !destination || !pickupDate || !pickupTime) {
      alert('Please fill in all required Customer and Trip details first.');
      return;
    }

    const rideProfile = rideMap[vehicle.type] || rideMap['Economy'];
    setSelectedCab({
      ...vehicle,
      rideType: rideProfile.id,
      baseFare: rideProfile.baseFare,
      perKmRate: rideProfile.perKmRate,
      surgePercent: rideProfile.surgePercent,
    });

    setTripDetails({
      customerName,
      customerPhone,
      customerAddress,
      pickup,
      drop: destination,
      date: pickupDate,
      time: pickupTime,
      returnDate,
      returnTime,
      chauffeur: chauffeur,
    });

    navigate('/fare-breakdown');
  };

  const swapLocations = () => {
    const temp = pickup;
    setPickup(destination);
    setDestination(temp);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f8f9fb]">
        <Loader2 className="w-12 h-12 animate-spin text-yellow-500 mb-4" />
        <p className="text-gray-500 font-medium">Loading premium fleet...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Book a Ride</h1>
          <p className="text-gray-600">Choose your destination and find the perfect ride</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Panel - Booking Form */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-6 space-y-6 sticky top-24">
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

                {/* Locations */}
                <div className="space-y-3 pb-4 border-b border-gray-100">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Trip Locations</h3>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-lg shadow-green-500/20" />
                    </div>
                    <input
                      type="text"
                      placeholder="Pickup location"
                      value={pickup}
                      onChange={handlePickupChange}
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                    />
                    {pickupSuggestions.length > 0 && (
                      <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                        {pickupSuggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleLocationSelect(suggestion, 'pickup')}
                            className="w-full text-left px-4 py-3 hover:bg-yellow-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-b-0"
                          >
                            <MapPin className="w-4 h-4 text-green-500" />
                            <span className="text-sm font-medium text-gray-700">{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-lg shadow-red-500/20" />
                    </div>
                    <input
                      type="text"
                      placeholder="Dropoff location"
                      value={destination}
                      onChange={handleDestChange}
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 transition-all font-medium text-gray-700 text-sm"
                    />
                    {destSuggestions.length > 0 && (
                      <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                        {destSuggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleLocationSelect(suggestion, 'destination')}
                            className="w-full text-left px-4 py-3 hover:bg-yellow-50 transition-colors flex items-center gap-3 border-b border-gray-50 last:border-b-0"
                          >
                            <MapPin className="w-4 h-4 text-red-500" />
                            <span className="text-sm font-medium text-gray-700">{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Schedule */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Schedule</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Pickup</label>
                    </div>
                    <input
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="px-3 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 text-xs"
                    />
                    <input
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="px-3 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="col-span-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Return (Optional)</label>
                    </div>
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="px-3 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 text-xs"
                    />
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="px-3 py-2 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-yellow-400 font-medium text-gray-700 text-xs"
                    />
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
                        <p className={`text-xs font-black uppercase tracking-widest ${chauffeur ? 'text-yellow-700' : 'text-gray-500'}`}>Add Chauffeur</p>
                        <p className="text-[10px] font-bold text-gray-400 mt-0.5">Professional Driver + ₹500</p>
                      </div>
                    </div>
                    <div className={`w-10 h-6 rounded-full p-1 transition-colors ${chauffeur ? 'bg-yellow-400' : 'bg-gray-200'}`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform ${chauffeur ? 'translate-x-4' : 'translate-x-0'} shadow-sm`} />
                    </div>
                  </button>
                </div>
              </div>

              {/* Popular Locations */}
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3">Popular Stops</p>
                <div className="flex flex-wrap gap-2">
                  {popularLocations.slice(0, 4).map((loc, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (!pickup) setPickup(loc);
                        else if (!destination) setDestination(loc);
                      }}
                      className="px-4 py-2 text-xs font-bold bg-gray-50 hover:bg-yellow-100/50 hover:text-yellow-700 rounded-xl transition-all border border-transparent hover:border-yellow-200"
                    >
                      {loc.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Vehicle Selection Grid */}
          <div className="lg:w-2/3">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Available Rides</h2>
              <p className="text-gray-500 font-medium">Select a strategy suitable for your journey</p>
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
              {vehicles.length === 0 ? (
                <div className="col-span-full py-12 text-center bg-white rounded-[2.5rem] shadow-sm border border-gray-100">
                  <Car className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-gray-900">No Vehicles Available</h3>
                  <p className="text-gray-500 mt-2">Please try again later or contact support.</p>
                </div>
              ) : (
                vehicles.map((v) => (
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
                        disabled={!customerName || !customerPhone || !customerAddress || !pickup || !destination || !pickupDate || !pickupTime}
                        className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest transition flex items-center justify-center gap-2 text-xs shadow-lg active:scale-95 ${customerName && customerPhone && customerAddress && pickup && destination && pickupDate && pickupTime
                          ? 'bg-yellow-400 text-black hover:bg-yellow-350 shadow-yellow-400/20'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                          }`}
                      >
                        {customerName && customerPhone && customerAddress && pickup && destination && pickupDate && pickupTime ? (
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
                )))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CabBooking;

