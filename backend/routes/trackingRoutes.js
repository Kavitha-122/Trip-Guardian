import express from 'express';
import { updateLocation, getTrackingStatus, getActiveTrips } from '../controllers/trackingController.js';

const router = express.Router();

router.post('/location', updateLocation);
router.get('/status/:bookingId', getTrackingStatus);
router.get('/active', getActiveTrips);

export default router;
