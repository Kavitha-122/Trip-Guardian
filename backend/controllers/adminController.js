import Admin from '../models/Admin.js';
import AdminActivity from '../models/AdminActivity.js';
import Vehicle from '../models/Vehicle.js';
import Trip from '../models/Trip.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Driver from '../models/Driver.js';
import StaffActivity from '../models/StaffActivity.js';
import DriverActivity from '../models/DriverActivity.js';
import jwt from 'jsonwebtoken';

// Auth Controllers
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`[Admin Login Attempt] Email: ${email}`);
        const admin = await Admin.findOne({ email });

        if (!admin) {
            console.log(`[Admin Login Failed] Admin not found for email: ${email}`);
            return res.status(401).json({ message: 'Invalid admin credentials' });
        }

        const isMatch = await admin.comparePassword(password);
        console.log(`[Admin Login Progress] Admin found. Password match: ${isMatch}`);

        if (isMatch) {
            admin.lastLogin = Date.now();
            await admin.save();

            const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });

            res.json({
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                token
            });
        } else {
            res.status(401).json({ message: 'Invalid admin credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const registerAdmin = async (req, res) => {
    try {
        const { name, email, password, accessCode } = req.body;

        // Security Check: Master Access Code
        const MASTER_CODE = process.env.ADMIN_MASTER_CODE || 'ADMIN123';
        if (accessCode !== MASTER_CODE) {
            return res.status(403).json({ message: 'Invalid Master Access Code. Registration denied.' });
        }

        const adminExists = await Admin.findOne({ email });
        if (adminExists) return res.status(400).json({ message: 'Admin already exists' });

        const admin = await Admin.create({ name, email, password });
        const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '30d' });

        res.status(201).json({
            _id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            token
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Dashboard Stats
export const getDashboardStats = async (req, res) => {
    try {
        const totalBookings = await Booking.countDocuments();
        const activeTrips = await Booking.countDocuments({ status: 'ongoing' });
        const completedTrips = await Booking.countDocuments({ status: 'completed' });
        const totalVehicles = await Vehicle.countDocuments();
        const totalUsers = await User.countDocuments();

        const revenueResult = await Booking.aggregate([
            { $match: { status: 'completed', paymentStatus: 'paid' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalPrice' },
                    relocationRevenue: { $sum: '$fareBreakdown.relocationFee' }
                }
            }
        ]);

        const crossBranchReturns = await Booking.countDocuments({
            $expr: {
                $and: [
                    { $ne: ["$pickupBranch", "$returnBranch"] },
                    { $ne: ["$pickupBranch", null] },
                    { $ne: ["$returnBranch", null] }
                ]
            }
        });

        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;
        const relocationRevenue = revenueResult.length > 0 ? revenueResult[0].relocationRevenue : 0;

        res.json({
            totalBookings,
            activeTrips,
            completedTrips,
            totalVehicles,
            totalUsers,
            totalRevenue,
            relocationRevenue,
            crossBranchReturns
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Helper for logging activity
const logActivity = async (adminId, actionType, referenceId, description) => {
    await AdminActivity.create({ adminId, actionType, referenceId, description });
    await Admin.findByIdAndUpdate(adminId, {
        $inc: { [`performanceStats.${getStatField(actionType)}`]: 1 }
    });
};

const getStatField = (actionType) => {
    switch (actionType) {
        case 'ADD_VEHICLE': return 'vehiclesAdded';
        case 'UPDATE_VEHICLE': return 'vehiclesUpdated';
        case 'MONITOR_TRIP': return 'tripsMonitored';
        case 'ADD_DRIVER': return 'driversAdded';
        case 'UPDATE_DRIVER': return 'driversUpdated';
        default: return 'issuesResolved';
    }
};

// Vehicle Management
export const getAllVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find();
        res.json(vehicles);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.create(req.body);
        await logActivity(req.admin._id, 'ADD_VEHICLE', vehicle._id, `Added vehicle ${vehicle.model}`);
        res.status(201).json(vehicle);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
        await logActivity(req.admin._id, 'UPDATE_VEHICLE', vehicle._id, `Updated vehicle ${vehicle.model}`);
        res.json(vehicle);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteVehicle = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id);
        if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });
        await vehicle.deleteOne();
        await logActivity(req.admin._id, 'DELETE_VEHICLE', vehicle._id, `Deleted vehicle ${vehicle.model}`);
        res.json({ message: 'Vehicle removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Trip & User Monitoring
export const getAllTrips = async (req, res) => {
    try {
        const trips = await Booking.find()
            .populate('user', 'name email phone address')
            .populate('vehicle', 'model image type')
            .populate('driver', 'name phone cabNumber')
            .populate('pickupBranch', 'branchName city')
            .populate('returnBranch', 'branchName city')
            .sort({ createdAt: -1 })
            .lean(); // Convert to plain JavaScript objects for better performance

        // Log sample trip data for debugging (first trip only)
        if (trips.length > 0) {
            console.log('Sample trip data:', JSON.stringify(trips[0], null, 2));
        }

        res.json(trips);
    } catch (error) {
        console.error('Error fetching trips:', error);
        res.status(500).json({ message: error.message });
    }
};

export const deleteTrip = async (req, res) => {
    try {
        const trip = await Booking.findById(req.params.id);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });

        await trip.deleteOne();
        await logActivity(req.admin._id, 'DELETE_TRIP', trip._id, `Deleted trip ${trip._id}`);
        res.json({ message: 'Trip removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');

        // Enhance users with booking stats
        const usersWithStats = await Promise.all(users.map(async (user) => {
            const bookingCount = await Booking.countDocuments({ user: user._id });
            const lastBooking = await Booking.findOne({ user: user._id }).sort({ createdAt: -1 });
            const activeTrip = await Booking.findOne({ user: user._id, status: 'ongoing' });

            return {
                ...user._doc,
                bookingCount,
                activeTrip: activeTrip ? {
                    id: activeTrip._id,
                    pickup: activeTrip.pickupLocation,
                    drop: activeTrip.dropoffLocation
                } : null,
                lastBooking: lastBooking ? {
                    date: lastBooking.createdAt,
                    status: lastBooking.status,
                    totalPrice: lastBooking.totalPrice
                } : null
            };
        }));

        res.json(usersWithStats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Driver Management
export const getAllDrivers = async (req, res) => {
    try {
        const drivers = await Driver.find().sort({ createdAt: -1 });
        res.json(drivers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addDriver = async (req, res) => {
    try {
        const driver = await Driver.create(req.body);
        await logActivity(req.admin._id, 'ADD_DRIVER', driver._id, `Added driver ${driver.name}`);
        res.status(201).json(driver);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateDriver = async (req, res) => {
    try {
        const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!driver) return res.status(404).json({ message: 'Driver not found' });
        await logActivity(req.admin._id, 'UPDATE_DRIVER', driver._id, `Updated driver ${driver.name}`);
        res.json(driver);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteDriver = async (req, res) => {
    try {
        const driver = await Driver.findById(req.params.id);
        if (!driver) return res.status(404).json({ message: 'Driver not found' });
        await driver.deleteOne();
        await logActivity(req.admin._id, 'DELETE_DRIVER', driver._id, `Deleted driver ${driver.name}`);
        res.json({ message: 'Driver removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAdminActivity = async (req, res) => {
    try {
        const activities = await AdminActivity.find()
            .populate('adminId', 'name email')
            .sort({ timestamp: -1 })
            .limit(100);
        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getStaffActivity = async (req, res) => {
    try {
        const activities = await StaffActivity.find()
            .populate('staffId', 'name email')
            .populate('bookingId')
            .sort({ timestamp: -1 })
            .limit(100);
        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getDriverActivity = async (req, res) => {
    try {
        const activities = await DriverActivity.find()
            .populate('driverId', 'name email')
            .populate('bookingId')
            .sort({ timestamp: -1 })
            .limit(100);
        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const activateAllDriversAndVehicles = async (req, res) => {
    try {
        const driversResult = await Driver.updateMany(
            { status: 'inactive' },
            { status: 'active', isAvailable: true }
        );

        const vehiclesResult = await Vehicle.updateMany(
            { status: 'inactive' },
            { status: 'active', isAvailable: true }
        );

        res.json({
            message: 'All inactive drivers and vehicles have been activated.',
            driversActivated: driversResult.modifiedCount,
            vehiclesActivated: vehiclesResult.modifiedCount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
