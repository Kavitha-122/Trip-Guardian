import mongoose from 'mongoose';
import StaffActivity from './models/StaffActivity.js';
import DriverActivity from './models/DriverActivity.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();
const inspectActivities = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const staff = await StaffActivity.find().limit(5);
        const driver = await DriverActivity.find().limit(5);
        let output = `Database: ${process.env.MONGO_URI}\n`;
        output += `Staff Activities: ${staff.length}\n`;
        staff.forEach(s => output += `ID:${s._id} Staff:${s.staffId} Action:${s.actionType} Time:${s.timestamp}\n`);
        output += `\nDriver Activities: ${driver.length}\n`;
        driver.forEach(d => output += `ID:${d._id} Driver:${d.driverId} Action:${d.actionType} Time:${d.timestamp}\n`);
        fs.writeFileSync('activity_inspect_real.txt', output);
        process.exit(0);
    } catch (err) { fs.writeFileSync('activity_inspect_real.txt', err.toString()); process.exit(1); }
};
inspectActivities();
