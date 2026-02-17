import mongoose from 'mongoose';
import Vehicle from './models/Vehicle.js';

async function checkVehicleStatus() {
    try {
        await mongoose.connect('mongodb://localhost:27017/cab-rental');
        console.log('Connected to MongoDB\n');

        const vehicles = await Vehicle.find({});
        console.log(`📊 Total vehicles in database: ${vehicles.length}\n`);

        const available = vehicles.filter(v => v.isAvailable === true);
        const unavailable = vehicles.filter(v => v.isAvailable !== true);

        console.log(`✅ Available vehicles (isAvailable=true): ${available.length}`);
        console.log(`❌ Unavailable vehicles (isAvailable=false/undefined): ${unavailable.length}\n`);

        console.log('Vehicle Status Details:');
        console.log('─'.repeat(80));
        vehicles.forEach(v => {
            const icon = v.isAvailable ? '✅' : '❌';
            console.log(`${icon} ${v.model.padEnd(30)} | isAvailable: ${v.isAvailable} | status: ${v.status}`);
        });
        console.log('─'.repeat(80));

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkVehicleStatus();
