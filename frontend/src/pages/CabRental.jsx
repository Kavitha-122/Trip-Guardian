import React, { useState, useRef } from 'react';
import Hero from '../components/Hero';
import BookingCard from '../components/BookingCard';
import VehicleGrid from '../components/VehicleGrid';
import FareBreakdown from '../components/FareBreakdown';
import Footer from '../components/Footer';
import { vehicles } from '../data/vehicles';

const CabRental = () => {
    const [bookingData, setBookingData] = useState(null);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [fare, setFare] = useState(null);
    const [showVehicles, setShowVehicles] = useState(false);

    const bookingRef = useRef(null);
    const vehiclesRef = useRef(null);
    const fareRef = useRef(null);

    // Scroll to booking section
    const scrollToBooking = () => {
        bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    // Calculate fare based on booking data and selected vehicle
    const calculateFare = (data, vehicle) => {
        // Mock distance calculation (in real app, use Google Maps API)
        const mockDistance = Math.floor(Math.random() * 300) + 50; // 50-350 km

        const baseFare = 40;
        const ratePerKm = vehicle?.ratePerKm || 12;
        const distanceCharge = Math.round(mockDistance * ratePerKm);
        const fuelCharge = Math.round((mockDistance / 15) * 110); // distance/15 * 110
        const driverAllowance = data.chauffeur ? 500 * data.duration : 0;

        let relocationFee = 0;
        if (data.pickupBranch && data.returnBranch && data.pickupBranch !== data.returnBranch) {
            // Mocking a fixed relocation fee for the local state calculation
            // In the real app, this would come from the backend API
            relocationFee = 250;
        }

        const subtotal = baseFare + distanceCharge + fuelCharge + driverAllowance + relocationFee;
        const taxes = Math.round(subtotal * 0.18); // 18% GST
        const totalEstimate = subtotal + taxes;

        return {
            baseFare,
            distance: mockDistance,
            distanceCharge,
            fuelCharge,
            driverAllowance,
            relocationFee,
            taxes,
            totalEstimate,
        };
    };

    // Handle fare generation
    const handleGenerateFare = (data) => {
        setBookingData(data);
        setShowVehicles(true);
        setFare(null);
        setSelectedVehicle(null);

        // Scroll to vehicles section
        setTimeout(() => {
            vehiclesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
    };

    // Handle vehicle selection
    const handleSelectVehicle = (vehicle) => {
        setSelectedVehicle(vehicle);

        if (bookingData) {
            const calculatedFare = calculateFare(bookingData, vehicle);
            setFare(calculatedFare);

            // Smooth scroll to fare breakdown after a short delay
            setTimeout(() => {
                fareRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 400);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <Hero onBookNowClick={scrollToBooking} />

            {/* Booking Card Section */}
            <div ref={bookingRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
                <BookingCard onGenerateFare={handleGenerateFare} />
            </div>

            {/* Vehicle Selection Section */}
            {showVehicles && (
                <div ref={vehiclesRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
                    <VehicleGrid
                        vehicles={vehicles}
                        selectedVehicle={selectedVehicle}
                        onSelectVehicle={handleSelectVehicle}
                    />
                </div>
            )}

            {/* Fare Breakdown Section */}
            {fare && selectedVehicle && (
                <div ref={fareRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Selected Vehicle Info */}
                        <div className="lg:col-span-2 bg-white rounded-3xl shadow-soft p-6 sm:p-8">
                            <h3 className="text-2xl font-bold text-secondary mb-6">
                                Your Selection
                            </h3>

                            <div className="flex flex-col sm:flex-row gap-6">
                                <div className="w-full sm:w-48 h-32 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center p-4">
                                    <img
                                        src={selectedVehicle.image}
                                        alt={selectedVehicle.model}
                                        className="w-full h-full object-contain"
                                    />
                                </div>

                                <div className="flex-1">
                                    <h4 className="text-xl font-bold text-secondary mb-2">
                                        {selectedVehicle.brand} {selectedVehicle.model}
                                    </h4>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-gray-500">Type:</span>
                                            <span className="ml-2 font-medium">{selectedVehicle.type}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Fuel:</span>
                                            <span className="ml-2 font-medium">{selectedVehicle.fuel}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Seats:</span>
                                            <span className="ml-2 font-medium">{selectedVehicle.seats}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Rating:</span>
                                            <span className="ml-2 font-medium">⭐ {selectedVehicle.rating}</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-100">
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">Pickup:</span> {bookingData.pickup}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">Drop:</span> {bookingData.drop}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">Duration:</span> {bookingData.duration} day(s)
                                        </p>
                                    </div>

                                    <button
                                        className="mt-6 w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary-dark text-secondary font-semibold rounded-xl transition-all shadow-medium"
                                    >
                                        Proceed to Book
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Fare Breakdown */}
                        <div className="lg:col-span-1">
                            <FareBreakdown
                                fare={fare}
                                bookingData={bookingData}
                                selectedVehicle={selectedVehicle}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Footer */}
            <Footer />
        </div>
    );
};

export default CabRental;
