import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Vehicle from './models/Vehicle.js';

dotenv.config();

const sampleVehicles = [
    {
        model: 'Toyota Innova Crysta',
        type: 'Premium',
        fuelType: 'Diesel',
        pricePerDay: 2000,
        perKmRate: 14,
        pickupLocation: 'Main Office',
        dropoffLocation: 'Main Office',
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800',
        features: ['AC', 'GPS', 'Music System', '7 Seater', 'Spacious'],
        isAvailable: true,
        status: 'available'
    },
    {
        model: 'Honda City',
        type: 'Economy',
        fuelType: 'Petrol',
        pricePerDay: 1500,
        perKmRate: 10,
        pickupLocation: 'Main Office',
        dropoffLocation: 'Main Office',
        rating: 4.6,
        image: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800',
        features: ['AC', 'Music System', '5 Seater', 'Fuel Efficient'],
        isAvailable: true,
        status: 'available'
    },
    {
        model: 'Maruti Swift Dzire',
        type: 'Economy',
        fuelType: 'Petrol',
        pricePerDay: 1200,
        perKmRate: 9,
        pickupLocation: 'Main Office',
        dropoffLocation: 'Main Office',
        rating: 4.5,
        image: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800',
        features: ['AC', 'Music System', '5 Seater', 'Compact'],
        isAvailable: true,
        status: 'available'
    }
];

const seedVehicles = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('MongoDB Connected');
        await Vehicle.deleteMany({});
        const vehicles = await Vehicle.insertMany(sampleVehicles);
        console.log(`Successfully seeded ${vehicles.length} vehicles`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding vehicles:', error);
        process.exit(1);
    }
};

seedVehicles();
