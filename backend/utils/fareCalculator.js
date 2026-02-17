/**
 * Computes the complete fare breakdown for a booking.
 * 
 * @param {number} baseFare - Total base rental cost (e.g., rate per day * days)
 * @param {number} distanceKm - Total distance in km
 * @param {number} ratePerKm - Charge per km
 * @param {number} fuelCharge - Total fuel surcharge
 * @param {number} driverAllowance - Total driver allowance
 * @param {number} taxPercent - Tax percentage (e.g., 18 for 18%)
 * @returns {Object} breakdown object
 */
export const computeFare = (baseFare, distanceKm, ratePerKm, fuelCharge, driverAllowance, taxPercent = 18) => {
    // validation
    const safeBaseFare = Math.max(0, baseFare || 0);
    const safeDistance = Math.max(0, distanceKm || 0);
    const safeRate = Math.max(0, ratePerKm || 0);
    const safeFuel = Math.max(0, fuelCharge || 0);
    const safeDriver = Math.max(0, driverAllowance || 0);
    const safeTaxPercent = Math.max(0, taxPercent || 0);

    const distanceCharge = safeDistance * safeRate;

    // Subtotal: Base + Distance + Fuel + Driver
    const subtotal = safeBaseFare + distanceCharge + safeFuel + safeDriver;

    // Tax Calculation on FULL subtotal
    const taxAmount = (subtotal * safeTaxPercent) / 100;

    const total = subtotal + taxAmount;

    return {
        baseFare: Number(safeBaseFare.toFixed(2)),
        distanceCharge: {
            km: Number(safeDistance.toFixed(2)),
            rate: Number(safeRate.toFixed(2)),
            cost: Number(distanceCharge.toFixed(2))
        },
        fuelCharge: Number(safeFuel.toFixed(2)),
        driverAllowance: Number(safeDriver.toFixed(2)),
        subtotal: Number(subtotal.toFixed(2)),
        taxPercent: Number(safeTaxPercent.toFixed(2)),
        taxAmount: Number(taxAmount.toFixed(2)),
        totalAmount: Number(Math.round(total).toFixed(2)) // Rounding total to nearest rupee if desired, or keep decimals. User said "2 decimals or nearest rupee". Let's stick to 2 decimals for precision, but total usually rounded.
    };
};
