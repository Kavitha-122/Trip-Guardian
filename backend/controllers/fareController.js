import Trip from '../models/Trip.js';
import Branch from '../models/Branch.js';
// Changed import from googleMapsService to osrmService
// Changed import from osrmService to graphHopperService
import { getDrivingDistanceKm } from '../services/graphHopperService.js';

export const calculateFare = async (req, res) => {
    try {
        const { pickupLocation, dropLocation, durationDays, chauffeur, pickupBranchId, returnBranchId } = req.body;

        if (!pickupLocation || !dropLocation || !durationDays) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const days = Number(durationDays) || 1;
        console.log('[Fare] Request:', { pickupLocation, dropLocation, days, chauffeur });

        // 1. Get Driving Distance
        let googleDistanceKm;
        try {
            googleDistanceKm = await getDrivingDistanceKm(pickupLocation, dropLocation);
        } catch (error) {
            console.error('[Fare] Distance error:', error);
            return res.status(500).json({ message: 'Could not calculate distance. Please check city names.' });
        }

        // 2. Inter-Branch Relocation Fee Logic
        let relocationFee = 0;
        let relocationDistance = 0;
        if (pickupBranchId && returnBranchId && pickupBranchId !== returnBranchId) {
            const [pBranch, rBranch] = await Promise.all([
                Branch.findById(pickupBranchId),
                Branch.findById(returnBranchId)
            ]);

            if (pBranch && rBranch) {
                // Simplified distance calculation using Haversine or similar could be done here, 
                // but let's use the same graphHopper service if coordinates are available
                // For now, let's assume a simplified calculation or a mock for branch distance
                // To be more accurate, we can geocode or use pre-stored coordinates
                const lat1 = pBranch.latitude;
                const lon1 = pBranch.longitude;
                const lat2 = rBranch.latitude;
                const lon2 = rBranch.longitude;

                // Haversine formula for distance between branches
                const R = 6371; // km
                const dLat = (lat2 - lat1) * Math.PI / 180;
                const dLon = (lon2 - lon1) * Math.PI / 180;
                const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                    Math.sin(dLon / 2) * Math.sin(dLon / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                relocationDistance = R * c;

                relocationFee = relocationDistance * 12; // ₹12/km
            }
        }

        // Pricing rules (per requirements)
        const baseFare = 40 * days;
        const distanceCharge = googleDistanceKm * 18;
        const fuelCharge = distanceCharge * 0.4;
        const driverAllowance = chauffeur ? 500 * days : 0;

        const subtotal = baseFare + distanceCharge + fuelCharge + driverAllowance + relocationFee;
        const tax = subtotal * 0.18;
        const totalEstimate = subtotal + tax;

        const fareBreakdown = {
            baseFare: Number(baseFare.toFixed(2)),
            distanceCharge: Number(distanceCharge.toFixed(2)),
            fuelCharge: Number(fuelCharge.toFixed(2)),
            driverAllowance: Number(driverAllowance.toFixed(2)),
            relocationFee: Number(relocationFee.toFixed(2)),
            tax: Number(tax.toFixed(2)),
            subtotal: Number(subtotal.toFixed(2))
        };

        // Persist trip
        const newTrip = new Trip({
            pickupLocation,
            dropLocation,
            googleDistanceKm,
            durationDays: days,
            chauffeur: Boolean(chauffeur),
            ...fareBreakdown,
            totalEstimate: Number(totalEstimate.toFixed(2))
        });

        await newTrip.save();

        console.log('[Fare] Success:', { distance: googleDistanceKm, totalEstimate });

        return res.status(201).json({
            googleDistanceKm,
            fareBreakdown,
            total: Number(totalEstimate.toFixed(2))
        });

    } catch (error) {
        console.error('Error in calculateFare:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
