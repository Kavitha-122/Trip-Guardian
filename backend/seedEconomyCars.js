import mongoose from 'mongoose';
import Vehicle from './models/Vehicle.js';
import Branch from './models/Branch.js';
import dotenv from 'dotenv';

dotenv.config();

const newVehicles = [
    {
        model: 'Maruti Swift',
        type: 'Economy (Hatchback)',
        fuelType: 'Petrol',
        pricePerDay: 1800,
        perKmRate: 15,
        rating: 4.5,
        image: 'https://imgd.aeplcdn.com/1056x594/n/cw/ec/48542/swift-exterior-right-front-three-quarter-30.jpeg?q=75',
        features: ['AC', 'Music System', 'Bluetooth'],
        isAvailable: true,
        status: 'available'
    },
    {
        model: 'Hyundai i20',
        type: 'Economy (Hatchback)',
        fuelType: 'Diesel',
        pricePerDay: 2000,
        perKmRate: 15,
        rating: 4.7,
        image: 'https://imgd.aeplcdn.com/1056x594/n/cw/ec/40530/i20-exterior-right-front-three-quarter-112.jpeg?q=75',
        features: ['AC', 'Touchscreen', 'Reverse Camera'],
        isAvailable: true,
        status: 'available'
    },
    {
        model: 'Tata Altroz',
        type: 'Economy (Hatchback)',
        fuelType: 'Diesel',
        pricePerDay: 1900,
        perKmRate: 15,
        rating: 4.6,
        image: 'https://imgd.aeplcdn.com/1056x594/n/cw/ec/26742/altroz-exterior-right-front-three-quarter-112.jpeg?q=75',
        features: ['AC', 'Harman Audio', 'Safety Rating 5*'],
        isAvailable: true,
        status: 'available'
    },
    {
        model: 'Toyota Glanza',
        type: 'Economy (Hatchback)',
        fuelType: 'Petrol',
        pricePerDay: 1850,
        perKmRate: 15,
        rating: 4.5,
        image: 'https://imgd.aeplcdn.com/1056x594/n/cw/ec/112839/glanza-exterior-right-front-three-quarter-5.jpeg?isig=0&q=75',
        features: ['AC', 'Automatic', 'LED Lights'],
        isAvailable: true,
        status: 'available'
    }
];

const seedEconomyCars = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected to MongoDB...');

        // Find a default branch to assign these cars to
        const defaultBranch = await Branch.findOne();

        const carsWithBranch = newVehicles.map(car => ({
            ...car,
            currentBranchId: defaultBranch ? defaultBranch._id : null,
            homeBranchId: defaultBranch ? defaultBranch._id : null,
            // pickup/return branch usually set during booking, but nice to have 'home'
        }));

        const createdVehicles = await Vehicle.insertMany(carsWithBranch);
        console.log(`Successfully added ${createdVehicles.length} Economy cars with ₹15/km rate.`);

        process.exit();
    } catch (err) {
        console.error('Error seeding vehicles:', err);
        process.exit(1);
    }
};

seedEconomyCars();
