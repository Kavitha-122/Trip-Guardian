import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { Loader2, CheckCircle2, ShieldCheck, CreditCard, ArrowLeft } from 'lucide-react';

const FareBreakdown = () => {
  const navigate = useNavigate();
  const { selectedCab, tripDetails, fareQuote, setFareQuote, setBooking } = useBooking();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedCab) {
      navigate('/rent-cab');
      return;
    }
    if (!tripDetails) {
      navigate('/cab-booking');
      return;
    }

    const fetchFare = async () => {
      setLoading(true);
      try {
        const resp = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/rides/calculate-fare`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pickupLocation: tripDetails.pickupLocation || tripDetails.pickup,
            dropLocation: tripDetails.dropLocation || tripDetails.drop,
            baseFare: selectedCab.baseFare,
            perKmRate: selectedCab.perKmRate,
            rideType: selectedCab.rideType || 'rental',
            chauffeur: tripDetails.driverRequired || tripDetails.chauffeur,
            days: tripDetails.numberOfDays || tripDetails.days || 1,
            estimatedKmPerDay: tripDetails.estimatedKmPerDay,
            carPriceDay: selectedCab.pricePerDay,
            pickupBranchId: tripDetails.pickupBranchId,
            returnBranchId: tripDetails.returnBranchId
          }),
        });

        const data = await resp.json();

        if (resp.status >= 400) {
          console.error('Fare calculation error:', data);
          alert(data.message || 'Failed to calculate fare');
        } else {
          setFareQuote(data);
        }
      } catch (e) {
        console.error('Fare fetch error:', e);
        alert('Could not calculate fare. Please check locations or try again.');
      } finally {
        setLoading(false);
      }
    };

    if (!fareQuote) fetchFare();
  }, [selectedCab, tripDetails, navigate, fareQuote, setFareQuote]);

  const handleConfirm = async () => {
    if (!fareQuote || !tripDetails) return;

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const resp = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/bookings/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rideType: selectedCab.rideType || 'rental',
          pickupLocation: tripDetails.pickupLocation || tripDetails.pickup,
          dropoffLocation: selectedCab.rideType === 'rental' ? (tripDetails.pickupLocation || tripDetails.pickup) : (tripDetails.dropLocation || tripDetails.drop),
          rentalStartTime: tripDetails.rentalStartTime,
          rentalEndTime: tripDetails.rentalEndTime,
          numberOfDays: tripDetails.numberOfDays || tripDetails.days || 1,
          estimatedKmPerDay: tripDetails.estimatedKmPerDay,
          totalEstimatedKm: tripDetails.totalEstimatedKm,
          notes: tripDetails.notes,
          driverRequired: tripDetails.driverRequired || tripDetails.chauffeur,
          chauffeur: tripDetails.chauffeur || tripDetails.driverRequired,
          fareBreakdown: fareQuote.fareBreakdown,
          totalFare: fareQuote.total,
          customerName: tripDetails.customerName,
          customerPhone: tripDetails.customerPhone,
          customerAddress: tripDetails.customerAddress,
          vehicleId: selectedCab._id,
          date: tripDetails.date,
          time: tripDetails.time,
          pickupBranchId: tripDetails.pickupBranchId,
          returnBranchId: tripDetails.returnBranchId
        }),
      });

      const data = await resp.json();
      if (resp.status >= 400) {
        console.error('Booking error:', data);
        alert(data.message || 'Booking failed');
        return;
      }

      console.log('[FareBreakdown] API Response:', data);
      console.log('[FareBreakdown] Driver from response:', data.driver);

      // Merge driver information into booking if available
      const bookingWithDriver = {
        ...data.booking,
        driver: data.driver || data.booking.driver
      };

      console.log('[FareBreakdown] Merged booking:', bookingWithDriver);
      console.log('[FareBreakdown] Driver in merged booking:', bookingWithDriver.driver);

      setBooking(bookingWithDriver);
      navigate('/booking-success');
    } catch (e) {
      console.error('Booking error:', e);
      alert('Booking failed.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !fareQuote) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f8f9fb]">
        <Loader2 className="w-12 h-12 animate-spin text-yellow-500 mb-4" />
        <p className="text-gray-500 font-medium">Calculating AI Fare Estimate...</p>
      </div>
    );
  }

  if (!selectedCab || !tripDetails || !fareQuote) return null;

  return (
    <div className="bg-[#f8f9fb] min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/trip-details')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-widest">Back to Selection</span>
        </button>

        <div className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-[2.5rem] shadow-xl shadow-gray-200/50 p-8 border border-gray-50">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Transparent Pricing</p>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-600 border border-green-100">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="text-[10px] font-black uppercase tracking-wider">Verified Trip</span>
              </div>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter">Fare Breakdown</h1>
            <p className="text-gray-500 font-medium mt-2">Detailed cost analysis for your {selectedCab.rideType} journey</p>
          </div>

          {/* Trip Summary Mini-Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl p-6 shadow-lg shadow-gray-200/30 border border-gray-50">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Journey</p>
              <div className="space-y-4">
                {(tripDetails.pickupBranchId && tripDetails.returnBranchId && tripDetails.pickupBranchId !== tripDetails.returnBranchId) ? (
                  <>
                    <div className="flex items-start gap-4">
                      <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shadow-lg shadow-green-500/20" />
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pickup</p>
                        <p className="text-sm font-bold text-gray-900 truncate">{tripDetails.pickupLocation || tripDetails.pickup}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shadow-lg shadow-red-500/20" />
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Return</p>
                        <p className="text-sm font-bold text-gray-900 truncate">{tripDetails.returnLocation || tripDetails.drop}</p>
                      </div>
                    </div>
                    <p className="text-[8px] font-bold text-blue-600 uppercase tracking-widest mt-2 bg-blue-50 p-2 rounded-lg border border-blue-100">
                      Cross-branch return enabled.
                    </p>
                  </>
                ) : (
                  <div className="flex items-start gap-4">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 shadow-lg shadow-green-500/20" />
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pickup & Return</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{tripDetails.pickupLocation || tripDetails.pickup}</p>
                    </div>
                  </div>
                )}

                {selectedCab.rideType !== 'rental' && (
                  <div className="flex items-start gap-4">
                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shadow-lg shadow-red-500/20" />
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Dropoff</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{tripDetails.dropLocation || tripDetails.drop}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="bg-white rounded-3xl p-6 shadow-lg shadow-gray-200/30 border border-gray-50">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Ride Info</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">base</p>
                  <p className="text-xl font-black text-gray-900 tracking-tighter">{fareQuote.fareBreakdown.meta?.kmPerDay || tripDetails.estimatedKmPerDay || 100} KM</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Distance</p>
                  <p className="text-xl font-black text-gray-900 tracking-tighter">{fareQuote.fareBreakdown.meta?.totalEstimatedKm || fareQuote.distanceKm || 0} KM</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Rental Duration</p>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Table */}
          <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 overflow-hidden border border-gray-50">
            <div className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center group">
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold text-gray-500 uppercase tracking-widest block">Base Rental Fee</span>
                    <span className="text-[10px] font-bold text-gray-400">{tripDetails.numberOfDays || tripDetails.days || 1} Days × ₹500/day</span>
                  </div>
                  <span className="text-lg font-black text-gray-900 tracking-tighter">₹{fareQuote.fareBreakdown.baseFare}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold text-gray-500 uppercase tracking-widest block">Distance Charge (includes fuel)</span>
                    <span className="text-[10px] font-bold text-gray-400">{fareQuote.distanceKm} km × ₹{fareQuote.fareBreakdown.distanceCharge?.rate || ((selectedCab.perKmRate || 12) + 5)}/km</span>
                  </div>
                  <span className="text-lg font-black text-gray-900 tracking-tighter">₹{fareQuote.fareBreakdown.distanceCharge?.cost || fareQuote.fareBreakdown.distanceCharge}</span>
                </div>

                {fareQuote.fareBreakdown.driverAllowance > 0 && (
                  <div className="flex justify-between items-center py-1">
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold text-gray-500 uppercase tracking-widest block">Driver Allowance</span>
                      <span className="text-[10px] font-bold text-gray-400">{tripDetails.numberOfDays || tripDetails.days || 1} Days × ₹500/day</span>
                    </div>
                    <span className="text-lg font-black text-gray-900 tracking-tighter">₹{fareQuote.fareBreakdown.driverAllowance}</span>
                  </div>
                )}

                {fareQuote.fareBreakdown.relocationFee > 0 && (
                  <div className="flex justify-between items-center py-1">
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold text-blue-600 uppercase tracking-widest block">Relocation Fee</span>
                      <span className="text-[10px] font-bold text-gray-400">Cross-Branch Return</span>
                    </div>
                    <span className="text-lg font-black text-blue-600 tracking-tighter">₹{fareQuote.fareBreakdown.relocationFee}</span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Service Tax ({fareQuote.fareBreakdown.taxPercent || 5}%)</span>
                  <span className="text-lg font-black text-gray-900 tracking-tighter">₹{fareQuote.fareBreakdown.taxAmount || fareQuote.fareBreakdown.tax}</span>
                </div>
              </div>

              <div className="bg-black text-white rounded-3xl p-8 flex items-center justify-between shadow-2xl shadow-black/20">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-yellow-500 mb-1">Total Payable</p>
                  <p className="text-4xl font-black tracking-tighter italic">₹{fareQuote.total}</p>
                </div>
                <CheckCircle2 className="w-12 h-12 text-yellow-500 opacity-20" />
              </div>

              <button
                onClick={handleConfirm}
                disabled={loading}
                className="w-full py-5 rounded-3xl bg-yellow-400 text-black font-black uppercase tracking-widest hover:bg-yellow-350 transition transform active:scale-[0.98] shadow-xl shadow-yellow-400/20 flex items-center justify-center gap-3 text-sm"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Confirm & Book Now
                  </>
                )}
              </button>
            </div>

            <div className="bg-gray-50 px-8 py-4 border-t border-gray-100 flex justify-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Secure Payment</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Free Cancellation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FareBreakdown;
