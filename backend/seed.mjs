import Admin from './models/Admin.js';
import Vehicle from './models/Vehicle.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected to MongoDB');

        const adminEmail = 'admin@tripguardian.ai';
        await Admin.deleteMany({ email: adminEmail });

        await Admin.create({
            name: 'System Admin',
            email: adminEmail,
            password: 'adminPassword123'
        });
        console.log('Admin user re-seeded successfully');

        const vehicleCount = await Vehicle.countDocuments();
        if (vehicleCount === 0) {
            await Vehicle.create([
                {
                    model: 'Tesla Model S',
                    type: 'Luxury',
                    fuelType: 'Electric',
                    pricePerDay: 5000,
                    isAvailable: true,
                    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89'
                }
            ]);
            console.log('Sample vehicle created');
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seed();
