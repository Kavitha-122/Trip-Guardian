import mongoose from 'mongoose';
import User from './models/User.js';
import Driver from './models/Driver.js';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();
const linkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        const users = await User.find({ role: 'driver' });
        const drivers = await Driver.find();
        let output = 'USERS (Role: driver):\n';
        users.forEach(u => output += `UID:${u._id} Name:${u.name} Email:${u.email}\n`);

        output += '\nLINKING RESULTS:\n';
        for (const driver of drivers) {
            const match = users.find(u =>
                (u.name && driver.name && u.name.toLowerCase() === driver.name.toLowerCase()) ||
                (u.phone === driver.phone)
            );
            if (match) {
                driver.user = match._id;
                await driver.save();
                output += `Linked Driver:${driver.name} to User:${match.email}\n`;
            } else {
                output += `NO MATCH for Driver:${driver.name}\n`;
            }
        }
        fs.writeFileSync('link_results.txt', output);
        process.exit(0);
    } catch (err) { fs.writeFileSync('link_results.txt', err.toString()); process.exit(1); }
};
linkUsers();
