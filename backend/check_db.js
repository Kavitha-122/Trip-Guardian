import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/cab-rental';

console.log(`Connecting to: ${mongoUri}`);

async function checkConnection() {
    try {
        await mongoose.connect(mongoUri);
        console.log('MongoDB connection successful');
        process.exit(0);
    } catch (err) {
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    }
}

checkConnection();
