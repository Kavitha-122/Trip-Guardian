import mongoose from 'mongoose';
import Driver from './models/Driver.js';
import Booking from './models/Booking.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();
const inspectData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const drivers = await Driver.find();
        let output = 'DRIVERS:\n';
        drivers.forEach(d => output += `ID:${d._id} User:${d.user} Name:${d.name} RTG:${d.rating}\n`);
        const bookings = await Booking.find({ driverRating: { $exists: true } });
        output += '\nBOOKINGS:\n';
        bookings.forEach(b => output += `BID:${b._id} D:${b.driver} D_ID:${b.driverId} RTG:${b.driverRating}\n`);
        fs.writeFileSync('inspect_output.txt', output);
        process.exit(0);
    } catch (err) { fs.writeFileSync('inspect_output.txt', err.toString()); process.exit(1); }
};
inspectData();
