import mongoose from 'mongoose';
import Admin from '../backend/models/Admin.js';
import Vehicle from '../backend/models/Vehicle.js';
import User from '../backend/models/User.js';
import Booking from '../backend/models/Booking.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/.env' });

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected to MongoDB');

        // 1. Create Sample Admin
        const adminEmail = 'admin@tripguardian.ai';
        const existingAdmin = await Admin.findOne({ email: adminEmail });
        if (!existingAdmin) {
            await Admin.create({
                name: 'System Administrator',
                email: adminEmail,
                password: 'adminPassword123', // Will be hashed by pre-save hook
                role: 'admin'
            });
            console.log('Sample admin created: admin@tripguardian.ai / adminPassword123');
        }

        // 2. Create Sample Vehicles if none exist
        const vehicleCount = await Vehicle.countDocuments();
        if (vehicleCount === 0) {
            await Vehicle.create([
                {
                    model: 'Tesla Model 3',
                    type: 'Luxury',
                    fuelType: 'Electric',
                    pricePerDay: 15,
                    isAvailable: true,
                    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=2071&auto=format&fit=crop'
                },
                {
                    model: 'Toyota Innova Crysta',
                    type: 'SUV',
                    fuelType: 'Diesel',
                    pricePerDay: 12,
                    isAvailable: true,
                    image: 'https://images.unsplash.com/photo-1581432195328-98e98030283b?q=80&w=2070&auto=format&fit=crop'
                }
            ]);
            console.log('Sample vehicles created');
        }

        console.log('Seeding complete');
        process.exit();
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
};

seedData();
