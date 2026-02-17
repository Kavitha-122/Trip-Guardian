import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { setupSocket } from './socket/socketHandler.js';

import userRoutes from './routes/userRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import fareRoutes from './routes/fareRoutes.js';
import ridesRoutes from './routes/ridesRoutes.js'; // <-- import rides route
import driverRoutes from './routes/driverRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import branchRoutes from './routes/branchRoutes.js';
import trackingRoutes from './routes/trackingRoutes.js';
import smsRoutes from './routes/smsRoutes.js';
import { initTripAutomation } from './services/tripAutomationService.js';
import { initScheduler } from './services/schedulerService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://ai-cab-tracking.web.app',
        'https://ai-cab-tracking.firebaseapp.com',
        'https://nonumbilical-unintelligibly-sarita.ngrok-free.dev'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
    credentials: true,
}));

// Methods and headers handled in global cors above
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    console.log(`Origin: ${req.headers.origin}`);
    next();
});
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api', fareRoutes);
app.use('/api/rides', ridesRoutes); // <-- use rides route
app.use('/api/drivers', driverRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/sms', smsRoutes);

app.get('/', (req, res) => {
    res.send('Trip Guardian AI API is running');
});

// Create HTTP Server
const httpServer = createServer(app);

// Setup Socket.IO
setupSocket(httpServer);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian', {})
    .then(() => {
        console.log('MongoDB Connected');
        initTripAutomation();
        initScheduler();
        httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch(err => console.log(err));
