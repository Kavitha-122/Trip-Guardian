import express from 'express';
import { createBooking, getBookings, estimateBookingPrice, createBookingFlow, getBookingById, getUserBookings, confirmPickup, confirmReturn, acceptRide, submitTripRating, cancelBooking, processPayment } from '../controllers/bookingController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', createBooking);
router.post('/estimate', estimateBookingPrice);
router.post('/create', protect, createBookingFlow);
router.get('/my-bookings/all', protect, getUserBookings);
router.post('/confirm-pickup', protect, confirmPickup);
router.post('/confirm-return', protect, confirmReturn);
router.post('/accept-ride', protect, acceptRide);
router.post('/:id/rate', protect, submitTripRating);
router.post('/:id/pay', protect, processPayment);
router.post('/:id/cancel', protect, cancelBooking);
router.get('/:id', getBookingById);
router.get('/', getBookings);

export default router;
