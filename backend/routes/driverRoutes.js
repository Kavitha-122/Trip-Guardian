import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { assignDriver, getDriverProfile, toggleDutyStatus } from '../controllers/driverController.js';

const router = express.Router();

router.get('/assign', assignDriver);
router.get('/me', protect, getDriverProfile);
router.patch('/status', protect, toggleDutyStatus);

export default router;

