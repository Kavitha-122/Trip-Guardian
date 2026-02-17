import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="bg-[#f8f9fb] min-h-screen">
            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&q=80"
                        alt="City road"
                        className="w-full h-full object-cover opacity-70"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
                </div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                    <div className="max-w-2xl text-white space-y-6">
                        <p className="text-sm uppercase tracking-[0.2em] text-yellow-300">Trip Guardian AI</p>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                            Book Reliable Cabs with Complete Fare Transparency
                        </h1>
                        <p className="text-lg text-gray-100 max-w-xl">
                            AI-powered fare breakdowns, live tracking, and trusted drivers for every city ride.
                        </p>
                        <div className="flex gap-4">
                            <Link
                                to={localStorage.getItem('token') ? "/dashboard" : "/login"}
                                className="px-6 py-3 bg-yellow-400 text-black font-semibold rounded-xl shadow-lg shadow-yellow-500/30 hover:-translate-y-0.5 transition"
                            >
                                Rent a Cab
                            </Link>
                            <a
                                href="#fleet"
                                className="px-6 py-3 border border-white/60 text-white font-semibold rounded-xl hover:bg-white hover:text-black transition"
                            >
                                View Fleet
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Optional Section: About / Features */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">Why Choose Trip Guardian AI?</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Enjoy hassle-free cab rentals with transparent pricing, AI fare breakdown, trusted drivers, and real-time tracking for a safe and convenient journey.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
                        <div className="bg-white rounded-2xl shadow-md p-6">
                            <h3 className="font-semibold text-gray-900 mb-2">Transparent Pricing</h3>
                            <p className="text-gray-600 text-sm">Know the fare upfront with a detailed AI breakdown before booking.</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-md p-6">
                            <h3 className="font-semibold text-gray-900 mb-2">Trusted Drivers</h3>
                            <p className="text-gray-600 text-sm">Only verified drivers with excellent ratings to ensure your safety.</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-md p-6">
                            <h3 className="font-semibold text-gray-900 mb-2">Live Tracking</h3>
                            <p className="text-gray-600 text-sm">Track your cab in real-time for complete peace of mind during your trip.</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
