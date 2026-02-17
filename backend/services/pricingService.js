import { featureStore } from './featureStore.js';
import { mlModel } from './mlModel.js';
import { computeFare } from '../utils/fareCalculator.js';

// Configuration
const BASE_RATE_PER_KM = 22; // INR
const MIN_FARE = 80;
const DRIVER_PAYOUT_RATIO = 0.8;
const FUEL_RATE_PER_KM = 6;  // Avg cost
const DRIVER_HOURLY_RATE = 150;

export const pricingService = {
    /**
     * Calculate optimal dynamic price and format breakdown for a ride request
     */
    calculateDynamicPrice: async (requestDetails) => {
        const {
            rideType,
            isRaining = false,
            days = 1,
            withDriver = false,
            distance,
            estimatedKmPerDay,
            carPriceDay = 0,
            perKmRate = 12,
            pickupBranchId,
            returnBranchId
        } = requestDetails;

        if (rideType === 'rental') {
            return pricingService.calculateRentalFare({
                days: Number(days),
                estimatedKmPerDay: Number(estimatedKmPerDay),
                carPriceDay: Number(carPriceDay),
                perKmRate: Number(perKmRate),
                driverRequired: !!withDriver,
                pickupBranchId,
                returnBranchId
            });
        }

        // --- Point-to-Point Logic (Existing) ---
        // RULE: Use ONLY the provided distance_in_km
        if (!distance || distance <= 0) {
            throw new Error("Distance missing — please provide distance_in_km.");
        }

        const distanceKm = parseFloat(distance);
        const durationMin = distanceKm * 3;
        const BASE_KM_RATE = 18;
        let multiplier = 1.0;
        if (isRaining) multiplier += 0.2;
        const ratePerKm = parseFloat((BASE_KM_RATE * multiplier).toFixed(2));
        const baseFare = 40;
        const FUEL_PRICE = 110;
        const FIXED_MILEAGE = 15;
        const fuelCharge = (distanceKm / FIXED_MILEAGE) * FUEL_PRICE;
        const DRIVER_RATE_PER_DAY = 500;
        const driverAllowance = withDriver ? (days * DRIVER_RATE_PER_DAY) : 0;

        const fare = computeFare(
            baseFare,
            distanceKm,
            ratePerKm,
            fuelCharge,
            driverAllowance,
            18 // 18% Tax for P2P
        );

        return {
            ...fare,
            meta: {
                distanceKm: parseFloat(distanceKm.toFixed(1)),
                etaEstimate: parseFloat(durationMin.toFixed(0)),
                surgeApplied: multiplier > 1.0,
                surgeMultiplier: multiplier
            }
        };
    },

    /**
     * Real-world chauffeur-driven rental fare calculation
     */
    calculateRentalFare: (details) => {
        const { days, estimatedKmPerDay, carPriceDay, perKmRate, driverRequired, pickupBranchId, returnBranchId, actualPickupTime, actualReturnTime } = details;

        // Sanity check: Cap days at 30 to prevent user error (e.g. 355 days)
        const rawDays = Number(days) || 1;
        let numberOfDays = Math.max(1, Math.min(rawDays, 60)); // Extended cap to 60 for long rentals

        let extraDayCharges = 0;
        let actualDurationDays = numberOfDays;

        if (actualPickupTime && actualReturnTime) {
            const start = new Date(actualPickupTime);
            const end = new Date(actualReturnTime);
            const diffMs = end - start;
            actualDurationDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

            if (actualDurationDays > numberOfDays) {
                const extraDays = actualDurationDays - numberOfDays;
                const dailyRate = 500 + ((Number(perKmRate) || 12) * (Number(estimatedKmPerDay) || 100)); // Base + Estimated KM cost
                extraDayCharges = extraDays * dailyRate * 1.5; // 1.5x penalty for late return
            }
        }

        const totalEstimatedKm = (Number(estimatedKmPerDay) || 100) * actualDurationDays;

        // Formula Components:
        // 1. Base Rental Fee = Base Fare per day * Days (Default 2000 if not provided)
        const totalBaseFare = 500 * numberOfDays;

        // 2. Distance Charge = totalEstimatedKm * (perKmRate + 5 for fuel)
        const fuelRate = 5;
        const combinedRate = (Number(perKmRate) || 12) + fuelRate;
        const distanceCharge = totalEstimatedKm * combinedRate;

        // 3. Fuel Cost merged into distance charge
        const fuelCharge = 0;

        // 4. Driver Allowance = driverRequired ? (numberOfDays * 500) : 0
        const driverAllowance = driverRequired ? (numberOfDays * 500) : 0;

        // 5. Relocation Fee = 250 if pickupBranch != returnBranch
        let relocationFee = 0;
        if (pickupBranchId && returnBranchId && pickupBranchId.toString() !== returnBranchId.toString()) {
            relocationFee = 250;
        }

        // Subtotal = (Base * Days) + (Per-km * TotalKm) + (Fuel * TotalKm) + (Driver * Days) + Relocation + ExtraCharges
        const subtotal = totalBaseFare + distanceCharge + fuelCharge + driverAllowance + relocationFee + extraDayCharges;

        // 5. Tax = 5% GST on the total rental amount
        const taxRate = 5;
        const taxAmount = (subtotal * taxRate) / 100;
        const totalFare = subtotal + taxAmount;

        return {
            baseFare: totalBaseFare,
            distanceCharge: {
                km: totalEstimatedKm,
                rate: combinedRate,
                cost: distanceCharge
            },
            fuelCharge: 0,
            driverAllowance: driverAllowance,
            relocationFee: relocationFee,
            extraDayCharges: Number(extraDayCharges.toFixed(2)),
            subtotal: Number(subtotal.toFixed(2)),
            taxPercent: taxRate,
            taxAmount: Number(taxAmount.toFixed(2)),
            totalAmount: Math.round(totalFare),
            meta: {
                numberOfDays: actualDurationDays,
                plannedDays: numberOfDays,
                kmPerDay: Number(estimatedKmPerDay) || 100,
                totalEstimatedKm,
                fuelRate,
                isLate: extraDayCharges > 0,
                returnPolicy: "Vehicle must be returned to the same pickup location."
            }
        };
    }
};
