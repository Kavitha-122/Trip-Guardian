import express from "express";
import { pricingService } from "../services/pricingService.js";

const router = express.Router();

const GOOGLE_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

/**
 * POST /api/calculate-fare
 */
router.post("/calculate-fare", async (req, res) => {
    try {
        const {
            pickupLocation,
            dropLocation,
            rideType = 'rental', // Default to rental for now as per context
            days,
            estimatedKmPerDay,
            chauffeur,
            baseFare = 80,
            perKmRate = 10,
            surgePercent = 0
        } = req.body;

        // Use PricingService for Rental Logic
        if (rideType === 'rental' || days) {
            const rentalFare = await pricingService.calculateRentalFare({
                days,
                estimatedKmPerDay,
                driverRequired: chauffeur
            });
            return res.json(rentalFare);
        }

        if (!pickupLocation || !dropLocation) {
            return res.status(400).json({
                message: "Pickup and drop locations are required"
            });
        }

        if (!GOOGLE_API_KEY) {
            return res.status(500).json({
                message: "Google Maps API key not configured"
            });
        }

        // ✅ Enforce full address (VERY IMPORTANT)
        const pickup = `${pickupLocation}, Chennai, Tamil Nadu, India`;
        const drop = `${dropLocation}, Chennai, Tamil Nadu, India`;

        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${encodeURIComponent(
            pickup
        )}&destinations=${encodeURIComponent(drop)}&key=${GOOGLE_API_KEY}`;

        const response = await fetch(url);
        const data = await response.json();

        if (
            data.status !== "OK" ||
            data.rows[0].elements[0].status !== "OK"
        ) {
            return res.status(400).json({
                message: "Unable to calculate distance"
            });
        }

        const distanceMeters =
            data.rows[0].elements[0].distance.value;
        const distanceKm = distanceMeters / 1000;

        // 🚨 Distance sanity check
        if (distanceKm > 300) {
            return res.status(400).json({
                message: "Invalid distance calculated. Please check locations."
            });
        }

        // 💰 Fare Calculation (P2P fallback)
        const distanceCharge = distanceKm * perKmRate;
        const subtotal = baseFare + distanceCharge;
        const surge = (subtotal * surgePercent) / 100;
        const tax = 0.18 * (subtotal + surge);
        const total = subtotal + surge + tax;

        res.json({
            distanceKm: distanceKm.toFixed(2),
            fareBreakdown: {
                baseFare: baseFare.toFixed(2),
                distanceCharge: distanceCharge.toFixed(2),
                surge: surge.toFixed(2),
                tax: tax.toFixed(2)
            },
            total: total.toFixed(2)
        });

    } catch (error) {
        console.error("Fare calculation error:", error);
        res.status(500).json({
            message: "Failed to calculate fare"
        });
    }
});

export default router;
