import React from 'react';
import { motion } from 'framer-motion';
import { Car, MapPin, Shield } from 'lucide-react';

const Hero = () => {
    const scrollToBooking = () => {
        const bookingSection = document.getElementById('booking-section');
        if (bookingSection) {
            bookingSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-hidden">
            {/* Background Image with Overlay */}
            <div
                className="absolute inset-0 bg-cover bg-center opacity-30"
                style={{
                    backgroundImage: "url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1920&q=80')",
                }}
            />

            {/* Content */}
            <div className="relative container-custom section">
                <div className="max-w-4xl mx-auto text-center">
                    {/* Main Heading */}
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
                    >
                        Book Your Ride{' '}
                        <span className="text-primary">Instantly</span>
                    </motion.h1>

                    {/* Subtext */}
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                        className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto"
                    >
                        Reliable city-to-city cab rentals with transparent pricing
                        and verified drivers
                    </motion.p>

                    {/* CTA Button */}
                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={scrollToBooking}
                        className="btn btn-primary text-lg px-10 py-4"
                    >
                        <Car size={24} />
                        Book a Cab Now
                    </motion.button>

                    {/* Features */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
                        className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto"
                    >
                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                                <MapPin className="text-primary" size={32} />
                            </div>
                            <h3 className="font-semibold text-lg mb-2">Real-Time Tracking</h3>
                            <p className="text-gray-400 text-sm">Track your ride in real-time</p>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                                <Shield className="text-primary" size={32} />
                            </div>
                            <h3 className="font-semibold text-lg mb-2">Verified Drivers</h3>
                            <p className="text-gray-400 text-sm">All drivers are background checked</p>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                                <Car className="text-primary" size={32} />
                            </div>
                            <h3 className="font-semibold text-lg mb-2">Transparent Pricing</h3>
                            <p className="text-gray-400 text-sm">No hidden charges, ever</p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Wave */}
            <div className="absolute bottom-0 left-0 right-0">
                <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 80C1200 80 1320 70 1380 65L1440 60V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#F9FAFB" />
                </svg>
            </div>
        </div>
    );
};

export default Hero;

