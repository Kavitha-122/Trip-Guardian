import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';

const BookingSuccess = () => {
  const navigate = useNavigate();
  const { booking, selectedCab, tripDetails } = useBooking();

  if (!booking) {
    navigate('/rent-cab');
    return null;
  }

  console.log('[BookingSuccess] Booking data:', booking);
  console.log('[BookingSuccess] Driver data:', booking.driver);
  console.log('[BookingSuccess] Driver required:', booking.driverRequired);
  console.log('[BookingSuccess] Trip details:', tripDetails);

  return (
    <div className="bg-[#f8f9fb] min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-yellow-500 mb-2">Trip Guardian AI</p>
          <h2 className="text-2xl font-bold text-gray-900">Your ride has been booked successfully</h2>
          <p className="text-gray-600 mt-1">Status: Scheduled</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Trip Summary</h3>
          <p className="text-sm text-gray-700">Cab: {selectedCab?.model || selectedCab?.rideType || booking.rideType}</p>
          <p className="text-sm text-gray-700">Pickup: {booking.pickupLocation || tripDetails?.pickup}</p>
          <p className="text-sm text-gray-700">Date & Time: {booking.date || tripDetails?.date} {booking.time || tripDetails?.time}</p>
          <p className="text-sm text-gray-700">Total Fare: ₹{booking.totalPrice || booking.totalFare || booking.fareBreakdown?.total}</p>
        </div>

        {booking.trackingToken && (
          <div className="bg-white rounded-2xl shadow-md p-6 space-y-4 border-2 border-blue-400/20">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-gray-900">Live Location Tracking</h3>
              <div className="px-2 py-0.5 rounded-lg bg-blue-500 text-[10px] font-black uppercase tracking-widest text-white">Live</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
              <p className="text-sm text-blue-800 font-medium mb-3">
                Share your live location with the admin to ensure safety and real-time monitoring.
              </p>
              <button
                onClick={() => navigate(`/live-tracking/${booking._id}?token=${booking.trackingToken}`)}
                className="w-full py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700 transition"
              >
                Open Live Tracking Link
              </button>
            </div>
          </div>
        )}

        {(tripDetails?.chauffeur || booking.driverRequired || booking.driver) && (
          <div className="bg-white rounded-2xl shadow-md p-6 space-y-4 border-2 border-yellow-400/20">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-gray-900">Professional Chauffeur</h3>
              <div className="px-2 py-0.5 rounded-lg bg-yellow-400 text-[10px] font-black uppercase tracking-widest text-black">Active</div>
            </div>
            {booking.driver ? (
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gray-50 overflow-hidden border border-gray-100 p-1">
                  {booking.driver.imageUrl ? (
                    <img src={booking.driver.imageUrl} alt={booking.driver.name} className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <div className="w-full h-full bg-yellow-50 flex items-center justify-center text-yellow-600 font-bold text-xl">
                      {booking.driver.name?.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-lg font-black text-gray-900 tracking-tight uppercase">{booking.driver.name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Phone: {booking.driver.phone || '—'}</p>
                    <div className="w-1 h-1 rounded-full bg-gray-300" />
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Cab: {booking.driver.cabNumber || '—'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Assigning your expert driver...</p>
              </div>
            )}
          </div>
        )}

        <button
          onClick={() => navigate('/dashboard')}
          className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:-translate-y-0.5 transition transform shadow"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default BookingSuccess;

