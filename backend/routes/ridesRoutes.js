import express from 'express';
import { calculateRideFare } from '../controllers/ridesController.js';
const router = express.Router();

// Existing rides routes here...

// Add this at the end:
// Use the controller instead of inline logic


router.post('/calculate-fare', calculateRideFare);

export default router;
