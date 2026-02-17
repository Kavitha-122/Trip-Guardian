import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Driver from '../models/Driver.js';

dotenv.config();

const sampleDrivers = [
    {
        name: 'Rajesh Kumar',
        phone: '+91 98765 43210',
        cabNumber: 'DL-01-AB-1234',
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        age: 35,
        licenseNumber: 'DL1420230001',
        experience: 10,
        rating: 4.8,
        isAvailable: true,
        isVerified: true
    },
    {
        name: 'Amit Sharma',
        phone: '+91 98765 43211',
        cabNumber: 'DL-02-CD-5678',
        imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
        age: 42,
        licenseNumber: 'DL1420230002',
        experience: 15,
        rating: 4.9,
        isAvailable: true,
        isVerified: true
    },
    {
        name: 'Vikram Singh',
        phone: '+91 98765 43212',
        cabNumber: 'DL-03-EF-9012',
        imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
        age: 28,
        licenseNumber: 'DL1420230003',
        experience: 5,
        rating: 4.6,
        isAvailable: false,
        isVerified: true
    },
    {
        name: 'Suresh Patel',
        phone: '+91 98765 43213',
        cabNumber: 'DL-04-GH-3456',
        imageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
        age: 38,
        licenseNumber: 'DL1420230004',
        experience: 12,
        rating: 4.7,
        isAvailable: true,
        isVerified: true
    },
    {
        name: 'Mohammed Ali',
        phone: '+91 98765 43214',
        cabNumber: 'DL-05-IJ-7890',
        imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400',
        age: 31,
        licenseNumber: 'DL1420230005',
        experience: 8,
        rating: 4.5,
        isAvailable: true,
        isVerified: true
    },
    {
        name: 'Ravi Verma',
        phone: '+91 98765 43215',
        cabNumber: 'DL-06-KL-2345',
        imageUrl: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=400',
        age: 45,
        licenseNumber: 'DL1420230006',
        experience: 18,
        rating: 4.9,
        isAvailable: false,
        isVerified: true
    }
];

const seedDrivers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('MongoDB Connected');

        // Clear existing drivers
        await Driver.deleteMany({});
        console.log('Cleared existing drivers');

        // Insert sample drivers
        const drivers = await Driver.insertMany(sampleDrivers);
        console.log(`✅ Successfully seeded ${drivers.length} drivers`);

        drivers.forEach(driver => {
            console.log(`  - ${driver.name} (${driver.cabNumber}) - ${driver.isAvailable ? 'Available' : 'Busy'}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error seeding drivers:', error);
        process.exit(1);
    }
};

seedDrivers();
