import mongoose from 'mongoose';
import Branch from './models/Branch.js';
import dotenv from 'dotenv';

dotenv.config();

const branches = [
    {
        branchId: 'BR001',
        branchName: 'Tumkur Main',
        city: 'Tumkur',
        latitude: 13.3392,
        longitude: 77.1140,
        activeVehiclesCount: 10
    },
    {
        branchId: 'BR002',
        branchName: 'Bangalore Central',
        city: 'Bangalore',
        latitude: 12.9716,
        longitude: 77.5946,
        activeVehiclesCount: 25
    },
    {
        branchId: 'BR003',
        branchName: 'Mysore Heritage',
        city: 'Mysore',
        latitude: 12.2958,
        longitude: 76.6394,
        activeVehiclesCount: 15
    }
];

const seedBranches = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian');
        console.log('Connected to MongoDB for seeding branches...');

        await Branch.deleteMany({});
        console.log('Cleared existing branches.');

        const createdBranches = await Branch.insertMany(branches);
        console.log(`Seeded ${createdBranches.length} branches successfully.`);

        process.exit();
    } catch (err) {
        console.error('Error seeding branches:', err);
        process.exit(1);
    }
};

seedBranches();
