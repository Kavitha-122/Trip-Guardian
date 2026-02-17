import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import { getIO } from '../socket/socketHandler.js';

export const updateLocation = async (req, res) => {
    try {
        const { bookingId, token, lat, lng, accuracy } = req.body;

        if (!bookingId || !token || !lat || !lng) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({ message: 'Invalid Booking ID format' });
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Validate Token
        if (booking.trackingToken !== token) {
            return res.status(403).json({ message: 'Invalid tracking token' });
        }

        // Validate Token Expiry
        if (new Date() > new Date(booking.trackingTokenExpiry)) {
            return res.status(403).json({ message: 'Tracking link expired' });
        }

        // Validate Status
        if (booking.status !== 'ongoing') {
            return res.status(400).json({ message: 'Tracking is only available for active trips' });
        }

        // Update Location
        booking.lastLocation = {
            lat,
            lng,
            timestamp: new Date(),
            accuracy
        };
        await booking.save();

        // Emit Socket Event to Admin Dashboard
        const io = getIO();
        io.emit('location-update', {
            bookingId,
            lat,
            lng,
            timestamp: booking.lastLocation.timestamp
        });

        res.json({ message: 'Location updated', success: true });

    } catch (error) {
        console.error('Error updating location:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

export const getTrackingStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { token } = req.query;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({ message: 'Invalid Booking ID format' });
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Simple validation for view access
        if (token && booking.trackingToken !== token) {
            return res.status(403).json({ message: 'Invalid token' });
        }

        // Return minimal info needed for tracking page
        res.json({
            status: booking.status,
            active: booking.status === 'ongoing',
            expiresAt: booking.trackingTokenExpiry
        });


    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getActiveTrips = async (req, res) => {
    try {
        const activeTrips = await Booking.find({
            status: 'ongoing'
        }).select('customerName customerPhone status lastLocation vehicle driver');

        // Transform to match frontend expectation if needed, or update frontend
        // LiveMonitoring.jsx expects: { booking, location }

        const response = activeTrips.map(trip => ({
            booking: trip,
            location: trip.lastLocation ? {
                coordinates: {
                    lat: trip.lastLocation.lat,
                    lng: trip.lastLocation.lng
                },
                timestamp: trip.lastLocation.timestamp,
                speed: 0 // Not currently stored
            } : null
        }));

        res.json(response);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
