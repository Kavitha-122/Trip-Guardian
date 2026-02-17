import Booking from '../models/Booking.js';
import { pricingService } from '../services/pricingService.js';
import Driver from '../models/Driver.js';
import Vehicle from '../models/Vehicle.js';
import Branch from '../models/Branch.js';
import { sendBookingConfirmationSMS } from '../services/twilioService.js';
import crypto from 'crypto';
import StaffActivity from '../models/StaffActivity.js';
import DriverActivity from '../models/DriverActivity.js';

export const estimateBookingPrice = async (req, res) => {
    try {
        const { zoneId, pickupLocation, dropLocation, isRaining, days, carPriceDay, carMileage, carFuelType, withDriver, distance } = req.body;

        if (!pickupLocation || !dropLocation) {
            return res.status(400).json({ message: 'Missing required fields: pickupLocation, dropLocation' });
        }

        const pricing = await pricingService.calculateDynamicPrice({
            zoneId,
            pickupLocation,
            dropLocation,
            isRraining: !!isRaining,
            days,
            carPriceDay: Number(carPriceDay),
            carMileage,
            carFuelType,
            withDriver,
            distance: Number(distance)
        });

        res.json(pricing);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const createBooking = async (req, res) => {
    try {
        const booking = await Booking.create(req.body);
        res.status(201).json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// New booking flow used by Trip Guardian AI UI
export const createBookingFlow = async (req, res) => {
    try {
        console.log('[BookingController] createBooking called');
        console.log('[BookingController] Request Body:', JSON.stringify(req.body, null, 2));

        const {
            user,
            vehicleId,
            driverId,
            rideType,
            pickupLocation,
            dropoffLocation,
            date,
            time,
            days,
            rentalStartTime,
            rentalEndTime,
            numberOfDays,
            estimatedKmPerDay,
            totalEstimatedKm,
            isDriverNeeded,
            notes,
            totalPrice,
            customerName,
            customerPhone, // Crucial check
            customerAddress,
            pickupBranchId,
            returnBranchId,
            fareBreakdown,
            distance, // Keep distance from original destructuring
            totalFare, // Keep totalFare from original destructuring
            chauffeur, // Keep chauffeur from original destructuring
            driverRequired // Keep driverRequired from original destructuring
        } = req.body;

        console.log(`[BookingController] Extracted Phone: '${customerPhone}'`);
        console.log('[Booking] Creating flow for:', { customerName, rideType, vehicleId });

        const userId = req.user?._id || req.body.userId; // Prefer authenticated user ID

        // Validation for rentals
        if (rideType === 'rental') {
            if (!pickupLocation || !rentalStartTime || !rentalEndTime || !fareBreakdown) {
                console.error('[Booking] Validation failed for rental');
                return res.status(400).json({ message: 'Missing required rental booking fields' });
            }
        } else {
            // Standard validation for P2P
            if (!pickupLocation || !dropoffLocation || !date || !time || !rideType || !fareBreakdown) {
                console.error('[Booking] Validation failed for P2P');
                return res.status(400).json({ message: 'Missing required booking fields' });
            }
        }

        let driver = null;
        // If chauffeur or driverRequired is requested, assign a meaningful driver
        // isDriverNeeded is already declared in destructuring above
        console.log('[Booking] Driver assignment check:', {
            chauffeur,
            driverRequired,
            isDriverNeeded
        });

        if (isDriverNeeded) {
            driver = await Driver.findOneAndUpdate(
                { isAvailable: true, status: 'active' },
                { isAvailable: false, status: 'assigned' },
                { new: true }
            );

            if (!driver) {
                console.log('[Booking] No available drivers found');
            } else {
                console.log(`[Booking] ✅ Assigned driver: ${driver.name} (${driver._id})`);
            }
        } else {
            console.log('[Booking] Driver not requested for this booking');
        }

        // Update vehicle status to "booked"
        if (vehicleId) {
            await Vehicle.findByIdAndUpdate(vehicleId, { status: 'booked', isAvailable: false });
        }

        // Generate Tracking Token
        const trackingToken = crypto.randomBytes(16).toString('hex');
        const trackingTokenExpiry = rentalEndTime
            ? new Date(new Date(rentalEndTime).getTime() + 24 * 60 * 60 * 1000) // 24h after end
            : new Date(Date.now() + 48 * 60 * 60 * 1000); // 48h from now

        const bookingData = {
            user: userId,
            vehicle: vehicleId,
            pickupLocation,
            dropoffLocation: rideType === 'rental' ? pickupLocation : dropoffLocation,
            date: date || (rentalStartTime ? new Date(rentalStartTime).toISOString().split('T')[0] : null),
            time: time || (rentalStartTime ? new Date(rentalStartTime).toTimeString().split(' ')[0].substring(0, 5) : null),
            days: days || numberOfDays || 1,
            rideType,
            distance: distance || totalEstimatedKm,
            fareBreakdown,
            totalPrice: totalFare,
            status: 'booked',
            driver: driver?._id,
            customerName,
            customerPhone,
            customerAddress,
            // Rental fields
            rentalStartTime,
            rentalEndTime,
            numberOfDays,
            estimatedKmPerDay,
            totalEstimatedKm,
            driverRequired: !!isDriverNeeded,
            notes,
            pickupBranch: pickupBranchId,
            returnBranch: returnBranchId,
            trackingToken,
            trackingTokenExpiry
        };

        const booking = await Booking.create(bookingData);

        // Send confirmation SMS
        if (customerPhone) {
            console.log(`[BookingController] customerPhone exists (${customerPhone}), attempting SMS...`);
            try {
                let vehicleName = 'Cab';
                if (vehicleId) {
                    const vehicle = await Vehicle.findById(vehicleId);
                    if (vehicle) vehicleName = vehicle.model;
                }

                const smsResult = await sendBookingConfirmationSMS(customerPhone, {
                    bookingId: booking._id,
                    customerName,
                    vehicleName,
                    pickupDate: booking.date,
                    rideType,
                    trackingToken: booking.trackingToken
                });
                console.log('[BookingController] SMS Service Result:', smsResult);
                console.log('---------------------------------------------------');
                console.log('✅ SMS Sent. Production Link:');
                console.log(`https://ai-cab-tracking.web.app/track/${booking._id}?token=${booking.trackingToken}`);
                console.log('---------------------------------------------------');
            } catch (smsError) {
                console.error('[Booking] SMS confirmation failed. Details:', smsError);
            }
        }

        // Schedule a job at rental end time (Simulated with setTimeout for this demo, 
        // in production use a formal task scheduler like node-cron or Agenda)
        // Automatic vehicle status update removed. Handled by Staff Confirmation.

        const responseData = {
            booking,
            driver: driver ? {
                driverId: driver._id,
                name: driver.name,
                phone: driver.phone,
                cabNumber: driver.cabNumber,
                imageUrl: driver.imageUrl,
                rating: driver.rating,
            } : null,
            message: 'Your ride has been booked successfully'
        };

        console.log('[Booking] Response data:', JSON.stringify({
            bookingId: booking._id,
            hasDriver: !!driver,
            driverName: driver?.name,
            driverRequired: booking.driverRequired
        }));

        return res.status(201).json(responseData);
    } catch (error) {
        console.error('[Booking] create flow error:', error);
        res.status(500).json({ message: error.message || 'Internal Server Error' });
    }
};

export const getBookings = async (req, res) => {
    try {
        const bookings = await Booking.find().populate('user').populate('vehicle').populate('driver');
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBookingById = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('driver');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('vehicle')
            .populate('driver')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
export const confirmPickup = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const staffId = req.user._id;

        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.actualPickupTime = new Date();
        booking.status = 'ongoing';
        booking.handledByStaffId = staffId;
        await booking.save();

        if (booking.vehicle) {
            await Vehicle.findByIdAndUpdate(booking.vehicle, { status: 'active', isAvailable: false });
        }

        // Log Activity
        await StaffActivity.create({
            staffId,
            actionType: 'PICKUP_CONFIRMED',
            bookingId,
            description: `Vehicle handover confirmed for booking ${bookingId}`
        });

        res.json({ message: 'Vehicle handed over to customer', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const confirmReturn = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const staffId = req.user._id;

        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.actualReturnTime = new Date();
        booking.status = 'completed';
        booking.handledByStaffId = staffId;

        // Final Fare Calculation Logic
        const pricing = await pricingService.calculateRentalFare({
            days: booking.days,
            estimatedKmPerDay: booking.estimatedKmPerDay,
            carPriceDay: 0, // Should be fetched from vehicle if needed
            perKmRate: 12, // Should be fetched from vehicle if needed
            driverRequired: booking.driverRequired,
            pickupBranchId: booking.pickupBranch,
            returnBranchId: booking.returnBranch,
            actualPickupTime: booking.actualPickupTime,
            actualReturnTime: booking.actualReturnTime
        });

        booking.fareBreakdown = pricing;
        booking.totalPrice = pricing.totalAmount;
        booking.paymentStatus = 'pending'; // Ensure payment status is set
        await booking.save();

        if (booking.vehicle) {
            await Vehicle.findByIdAndUpdate(booking.vehicle, {
                status: 'available',
                isAvailable: true,
                currentBranchId: booking.returnBranch
            });

            // Update branch counts
            if (booking.returnBranch) {
                await Branch.findByIdAndUpdate(booking.returnBranch, { $inc: { activeVehiclesCount: 1 } });
            }
            if (booking.pickupBranch) {
                await Branch.findByIdAndUpdate(booking.pickupBranch, { $inc: { activeVehiclesCount: -1 } });
            }
        }

        // Log Activity
        await StaffActivity.create({
            staffId,
            actionType: 'RETURN_CONFIRMED',
            bookingId,
            description: `Vehicle return confirmed for booking ${bookingId}. Final fare: ₹${booking.totalPrice}`
        });

        res.json({ message: 'Vehicle returned successfully', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const submitTripRating = async (req, res) => {
    try {
        const { id } = req.params;
        const { driverRating, vehicleRating, feedback } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (booking.status !== 'completed') return res.status(400).json({ message: 'Can only rate trips after completion' });

        // Check if already rated (simple check if either rating exists)
        if (booking.driverRating || booking.vehicleRating) {
            return res.status(400).json({ message: 'You have already submitted a rating for this trip' });
        }

        booking.driverRating = driverRating || undefined;
        booking.vehicleRating = vehicleRating || undefined;
        booking.generalFeedback = feedback || ''; // Store general feedback

        // Backward compatibility: also save to driverFeedback for now
        if (driverRating) booking.driverFeedback = feedback;

        await booking.save();

        // Update Driver's Average Rating
        if (driverRating && booking.driver) {
            const driver = await Driver.findById(booking.driver);
            if (driver) {
                driver.numberOfRatings = (driver.numberOfRatings || 0) + 1;
                driver.driverRatingSum = (driver.driverRatingSum || 0) + driverRating;
                driver.rating = Number((driver.driverRatingSum / driver.numberOfRatings).toFixed(1));
                await driver.save();
            }
        }

        // Update Vehicle's Average Rating
        if (vehicleRating && booking.vehicle) {
            const vehicle = await Vehicle.findById(booking.vehicle);
            if (vehicle) {
                vehicle.numberOfRatings = (vehicle.numberOfRatings || 0) + 1;
                vehicle.ratingSum = (vehicle.ratingSum || 0) + vehicleRating;
                vehicle.rating = Number((vehicle.ratingSum / vehicle.numberOfRatings).toFixed(1));
                await vehicle.save();
            }
        }

        res.json({ message: 'Thank you for your feedback!', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const acceptRide = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const driverUserId = req.user._id;

        // Find the Driver record associated with this User
        const driver = await Driver.findOne({ user: driverUserId });
        if (!driver) return res.status(404).json({ message: 'Driver profile not found' });

        const booking = await Booking.findById(bookingId);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        booking.driver = driver._id; // Link to Driver record
        booking.driverId = driverUserId; // Link to User record
        booking.driverStatus = 'assigned';
        await booking.save();

        // Log Activity
        await DriverActivity.create({
            driverId: driverUserId,
            actionType: 'RIDE_ACCEPTED',
            bookingId,
            description: `Driver accepted ride for booking ${bookingId}`
        });

        res.json({ message: 'Ride accepted', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const processPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { paymentMethod, paymentDetails } = req.body;

        const booking = await Booking.findById(id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (booking.status !== 'completed') {
            return res.status(400).json({ message: 'Can only pay for completed trips' });
        }

        booking.paymentStatus = 'paid';
        booking.paymentMethod = paymentMethod;
        booking.paymentDetails = paymentDetails;
        await booking.save();

        // Log Admin Activity for successful payment
        // If handledByStaffId is present, attribute to them. If not (user payment), attribute to the user themselves or system.
        // Mongoose ref 'User' allows any valid user ID.
        try {
            await StaffActivity.create({
                staffId: booking.handledByStaffId || req.user._id,
                actionType: 'PAYMENT_SUCCESS',
                bookingId: booking._id,
                description: `Payment of ₹${booking.totalPrice} received via ${paymentMethod} for booking ${booking._id}`
            });
        } catch (logError) {
            console.warn('Failed to log payment activity:', logError.message);
            // Don't fail the request just because logging failed
        }

        res.json({ message: 'Payment processed successfully', booking });
    } catch (error) {
        console.error('Payment processing error:', error);
        res.status(500).json({ message: error.message });
    }
};

export const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findById(id);

        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        // Allow cancellation only for 'booked' or 'pending' status
        if (booking.status !== 'booked' && booking.status !== 'pending') {
            return res.status(400).json({ message: 'Cannot cancel a trip that is already ongoing or completed' });
        }

        booking.status = 'cancelled';
        await booking.save();

        // Release Vehicle
        if (booking.vehicle) {
            await Vehicle.findByIdAndUpdate(booking.vehicle, {
                status: 'available',
                isAvailable: true
            });
        }

        // Release Driver
        if (booking.driver) {
            await Driver.findByIdAndUpdate(booking.driver, {
                status: 'active',
                isAvailable: true
            });
        }

        res.json({ message: 'Booking cancelled successfully', booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
