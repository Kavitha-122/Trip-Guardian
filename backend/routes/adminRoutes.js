import express from 'express';
import {
    loginAdmin,
    registerAdmin,
    getDashboardStats,
    getAllVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    getAllTrips,
    getAllUsers,
    getAdminActivity,
    getAllDrivers,
    addDriver,
    updateDriver,
    deleteDriver,
    deleteTrip,
    activateAllDriversAndVehicles,
    getStaffActivity,
    getDriverActivity
} from '../controllers/adminController.js';
import { adminProtect } from '../utils/adminAuth.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.post('/register', registerAdmin);
router.get('/stats', adminProtect, getDashboardStats);

// Vehicle routes
router.get('/vehicles', adminProtect, getAllVehicles);
router.post('/vehicles', adminProtect, addVehicle);
router.put('/vehicles/:id', adminProtect, updateVehicle);
router.delete('/vehicles/:id', adminProtect, deleteVehicle);

// Trip & User routes
router.get('/trips', adminProtect, getAllTrips);
router.delete('/trips/:id', adminProtect, deleteTrip);
router.get('/users', adminProtect, getAllUsers);

// Activity log
router.get('/activity', adminProtect, getAdminActivity);
router.get('/activity/staff', adminProtect, getStaffActivity);
router.get('/activity/driver', adminProtect, getDriverActivity);

// Driver routes
router.get('/drivers', adminProtect, getAllDrivers);
router.post('/drivers', adminProtect, addDriver);
router.put('/drivers/:id', adminProtect, updateDriver);
router.delete('/drivers/:id', adminProtect, deleteDriver);

router.post('/activate-all', adminProtect, activateAllDriversAndVehicles);

export default router;
