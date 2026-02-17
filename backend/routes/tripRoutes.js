import express from 'express';
import { calculateFare, startTrip, trackTrip } from '../controllers/tripController.js';

const router = express.Router();

router.post('/calculate-fare', calculateFare);
router.post('/start', startTrip);
router.get('/track/:bookingId', trackTrip);

export default router;
