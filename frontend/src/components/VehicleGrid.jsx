import React from 'react';
import { motion } from 'framer-motion';
import VehicleCard from './VehicleCard';

const VehicleGrid = ({ vehicles, selectedVehicle, onSelectVehicle }) => {
    if (!vehicles || vehicles.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-gray-400 mb-4">
                    <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-6a2 2 0 012-2h2a2 2 0 012 2v6m-6 0h6m-6 0H7m8 0h2" />
                    </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No vehicles available</h3>
                <p className="text-gray-500">Please try adjusting your filters</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-2xl sm:text-3xl font-bold text-secondary">
                    Choose Your Vehicle
                </h2>
                <p className="text-gray-500">
                    <span className="font-semibold text-secondary">{vehicles.length}</span> available
                </p>
            </div>

            {/* Grid */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
                {vehicles.map((vehicle, index) => (
                    <motion.div
                        key={vehicle.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.4 }}
                    >
                        <VehicleCard
                            vehicle={vehicle}
                            isSelected={selectedVehicle?.id === vehicle.id}
                            onSelect={onSelectVehicle}
                        />
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default VehicleGrid;
