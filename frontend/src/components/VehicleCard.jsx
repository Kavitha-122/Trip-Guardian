import React from 'react';
import { motion } from 'framer-motion';
import { Users, Fuel, Star, Check } from 'lucide-react';

const VehicleCard = ({ vehicle, isSelected, onSelect }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
            className={`relative bg-white rounded-2xl shadow-soft hover:shadow-medium transition-all overflow-hidden cursor-pointer ${isSelected ? 'ring-4 ring-primary' : ''
                }`}
            onClick={() => onSelect && onSelect(vehicle)}
        >
            {/* Selection Indicator */}
            {isSelected && (
                <div className="absolute top-3 right-3 bg-primary rounded-full p-1.5 z-10">
                    <Check className="w-5 h-5 text-secondary" />
                </div>
            )}

            {/* Vehicle Image */}
            <div className="relative h-48 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <img
                    src={vehicle.image}
                    alt={vehicle.model}
                    className="w-full h-full object-contain"
                />

                {/* Badge for Premium */}
                {vehicle.isPremium && (
                    <span className="absolute top-3 left-3 bg-secondary text-primary text-xs font-semibold px-3 py-1 rounded-full">
                        Premium
                    </span>
                )}
            </div>

            {/* Vehicle Details */}
            <div className="p-5">
                {/* Model Name */}
                <h3 className="text-xl font-bold text-secondary mb-1">
                    {vehicle.model}
                </h3>
                <p className="text-sm text-gray-500 mb-4">{vehicle.brand}</p>

                {/* Features */}
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" />
                        <span>{vehicle.seats} Seats</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Fuel className="w-4 h-4" />
                        <span>{vehicle.fuel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span>{vehicle.rating}</span>
                    </div>
                </div>

                {/* Pricing */}
                <div className="flex items-end justify-between pt-4 border-t border-gray-100">
                    <div>
                        <p className="text-2xl font-bold text-secondary">
                            ₹{vehicle.priceDay}
                        </p>
                        <p className="text-xs text-gray-500">per day</p>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onSelect && onSelect(vehicle);
                        }}
                        className={`px-5 py-2 rounded-lg font-medium text-sm transition-all ${isSelected
                                ? 'bg-primary text-secondary'
                                : 'bg-secondary text-white hover:bg-secondary-light'
                            }`}
                    >
                        {isSelected ? 'Selected' : 'Select'}
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
};

export default VehicleCard;
