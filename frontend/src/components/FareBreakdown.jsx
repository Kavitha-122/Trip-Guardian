import React from 'react';
import { motion } from 'framer-motion';
import { Receipt, MapPin, Fuel, User, Calculator, Sparkles } from 'lucide-react';

const FareBreakdown = ({ fare, bookingData, selectedVehicle }) => {
    if (!fare) {
        return null;
    }

    const lineItems = [
        {
            icon: Receipt,
            label: 'Base Fare',
            value: fare.baseFare || 40,
            color: 'text-blue-600',
        },
        {
            icon: MapPin,
            label: 'Distance',
            value: `${fare.distance || 0} km`,
            color: 'text-green-600',
            isInfo: true,
        },
        {
            icon: Calculator,
            label: 'Distance Charge',
            value: fare.distanceCharge || 0,
            color: 'text-purple-600',
            description: `@ ₹${selectedVehicle?.ratePerKm || 12}/km`,
        },
        {
            icon: Fuel,
            label: 'Fuel Charge',
            value: fare.fuelCharge || 0,
            color: 'text-orange-600',
        },
    ];

    if (fare.relocationFee > 0) {
        lineItems.push({
            icon: MapPin,
            label: 'Inter-Branch Relocation Fee',
            value: fare.relocationFee,
            color: 'text-red-600',
            description: 'Returning to a different branch',
        });
    }

    if (bookingData?.chauffeur || fare.driverAllowance > 0) {
        lineItems.push({
            icon: User,
            label: 'Driver Allowance',
            value: fare.driverAllowance || 0,
            color: 'text-indigo-600',
            description: `₹500 × ${bookingData?.duration || 1} day(s)`,
        });
    }

    lineItems.push({
        icon: Receipt,
        label: 'Taxes (GST 18%)',
        value: fare.taxes || 0,
        color: 'text-gray-600',
    });

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-3xl shadow-strong p-6 sm:p-8"
        >
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-primary/10 rounded-xl">
                    <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <div>
                    <h3 className="text-2xl font-bold text-secondary">Fare Breakdown</h3>
                    <p className="text-sm text-gray-500">Transparent pricing details</p>
                </div>
            </div>

            {/* Line Items */}
            <div className="space-y-4 mb-6">
                {lineItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <motion.div
                            key={item.label}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0"
                        >
                            <div className="flex items-start gap-3 flex-1">
                                <Icon className={`w-5 h-5 mt-0.5 ${item.color}`} />
                                <div>
                                    <p className="font-medium text-gray-900">{item.label}</p>
                                    {item.description && (
                                        <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                                    )}
                                </div>
                            </div>
                            <div className="text-right">
                                <p className={`font-semibold ${item.isInfo ? 'text-gray-700' : 'text-gray-900'}`}>
                                    {item.isInfo ? item.value : `₹${item.value}`}
                                </p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Total */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
                className="bg-gradient-to-r from-primary to-cab-yellow-dark rounded-2xl p-5 mt-6"
            >
                <div className="flex items-center justify-between text-secondary">
                    <div>
                        <p className="text-sm font-medium opacity-90">Total Estimate</p>
                        <p className="text-3xl font-bold">₹{fare.totalEstimate || 0}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs opacity-75">All inclusive</p>
                        <p className="text-sm font-semibold">No hidden charges</p>
                    </div>
                </div>
            </motion.div>

            {/* Info */}
            <p className="text-xs text-gray-500 text-center mt-4">
                * Final fare may vary based on actual distance traveled
            </p>
        </motion.div>
    );
};

export default FareBreakdown;
