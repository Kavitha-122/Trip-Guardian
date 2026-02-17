import Trip from '../models/Trip.js';

export const calculateFare = async (req, res) => {
    try {
        const { pickupLocation, dropLocation, distanceInKm, durationDays = 1, chauffeur = false } = req.body;

        // RULE: Never estimate or guess distance.
        if (distanceInKm === undefined || distanceInKm === null || distanceInKm === '') {
            return res.status(400).json({ error: "ERROR: distanceInKm is required." });
        }

        const distance = Number(distanceInKm);
        const days = Number(durationDays);
        if (isNaN(distance) || distance < 0) {
            return res.status(400).json({ error: "ERROR: Invalid distanceInKm provided." });
        }

        // PRICING RULES:
        // Base Fare = 40 (always)
        const baseFare = 40;

        // Per KM Rate = 18
        const ratePerKm = 18;
        const distanceCharge = distance * ratePerKm;

        // Fuel Charge = (distanceInKm / 15) * 110
        const fuelCharge = (distance / 15) * 110;

        // Driver Allowance = chauffeur ? 500 per day : 0
        const driverAllowance = chauffeur ? (500 * days) : 0;

        // Subtotal for Tax Calculation
        const subtotal = baseFare + distanceCharge + fuelCharge + driverAllowance;

        // Tax = 18%
        const tax = subtotal * 0.18;

        // Total Estimate
        const totalEstimate = subtotal + tax;

        // Create Breakdown Object
        const fareBreakdown = {
            baseFare: Number(baseFare.toFixed(2)),
            distanceCharge: Number(distanceCharge.toFixed(2)),
            fuelCharge: Number(fuelCharge.toFixed(2)),
            driverAllowance: Number(driverAllowance.toFixed(2)),
            tax: Number(tax.toFixed(2)),
            subtotal: Number(subtotal.toFixed(2))
        };

        const total = Number(totalEstimate.toFixed(2));

        // Save to Database (Collection: trips)
        // Note: We normally might only save confirmed bookings, but user requested 'Collection: trips' with these fields
        // which implies saving the calculation result.
        const newTrip = new Trip({
            pickupLocation,
            dropLocation,
            googleDistanceKm: distance,
            durationDays: days,
            chauffeur,
            baseFare: fareBreakdown.baseFare,
            distanceCharge: fareBreakdown.distanceCharge,
            fuelCharge: fareBreakdown.fuelCharge,
            driverAllowance: fareBreakdown.driverAllowance,
            tax: fareBreakdown.tax,
            totalEstimate: total
        });

        await newTrip.save();

        // Response
        res.status(200).json({
            fareBreakdown,
            total,
            tripId: newTrip._id
        });

    } catch (error) {
        console.error("Fare Calculation Error:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

export const startTrip = async (req, res) => {
    try {
        const { bookingId } = req.body;
        if (!bookingId) return res.status(400).json({ message: 'bookingId is required' });
        // This is a stub; in production we'd update booking status and push events
        return res.status(200).json({ message: 'Trip Started', bookingId, status: 'started' });
    } catch (error) {
        console.error('[Trip] start error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

export const trackTrip = async (req, res) => {
    try {
        const { bookingId } = req.params;
        if (!bookingId) return res.status(400).json({ message: 'bookingId is required' });

        // Mock tracking payload (API-ready for real GPS integration)
        return res.status(200).json({
            bookingId,
            status: 'started',
            driverLocation: { lat: 28.6139, lng: 77.2090 },
            userLocation: { lat: 28.5355, lng: 77.3910 },
            etaMinutes: 12,
            lastUpdated: new Date(),
        });
    } catch (error) {
        console.error('[Trip] track error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};