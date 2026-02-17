import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext(null);

export const BookingProvider = ({ children }) => {
  const [selectedCab, setSelectedCab] = useState(null);
  const [tripDetails, setTripDetails] = useState(null);
  const [fareQuote, setFareQuote] = useState(null);
  const [booking, setBooking] = useState(null);

  const reset = () => {
    setTripDetails(null);
    setFareQuote(null);
    setBooking(null);
  };

  return (
    <BookingContext.Provider
      value={{
        selectedCab,
        setSelectedCab,
        tripDetails,
        setTripDetails,
        fareQuote,
        setFareQuote,
        booking,
        setBooking,
        reset,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
};

