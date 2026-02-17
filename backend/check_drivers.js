import mongoose from 'mongoose';
import Driver from './models/Driver.js';

async function checkDrivers() {
    try {
        await mongoose.connect('mongodb://localhost:27017/cab-rental');
        console.log('Connected to MongoDB');

        const drivers = await Driver.find({});
        console.log(`\n📊 Total drivers in database: ${drivers.length}\n`);

        if (drivers.length === 0) {
            console.log('❌ No drivers found in database!');
            console.log('💡 Run: node seedDrivers.js to add drivers\n');
        } else {
            console.log('Driver Status:');
            console.log('─'.repeat(80));
            drivers.forEach(driver => {
                const statusIcon = driver.isAvailable && driver.status === 'active' ? '✅' : '❌';
                console.log(`${statusIcon} ${driver.name.padEnd(20)} | Available: ${driver.isAvailable.toString().padEnd(5)} | Status: ${driver.status.padEnd(10)} | Phone: ${driver.phone}`);
            });
            console.log('─'.repeat(80));

            const available = drivers.filter(d => d.isAvailable && d.status === 'active');
            console.log(`\n✅ Available drivers: ${available.length}`);
            console.log(`❌ Unavailable drivers: ${drivers.length - available.length}\n`);
        }

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkDrivers();
