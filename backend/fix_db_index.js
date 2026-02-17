import mongoose from 'mongoose';
import getLocationModel from './models/Location.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/trip-guardian', {})
    .then(async () => {
        console.log('Connected to DB');
        const db = mongoose.connection.db;
        const collection = db.collection('locations');

        try {
            // List indexes
            const indexes = await collection.indexes();
            console.log('Current Indexes:', indexes);

            // Drop trackingToken_1 index if it exists
            const indexName = 'trackingToken_1';
            const indexExists = indexes.some(idx => idx.name === indexName);

            if (indexExists) {
                await collection.dropIndex(indexName);
                console.log(`Dropped index: ${indexName}`);
            } else {
                console.log(`Index ${indexName} not found (maybe already correct).`);
            }

        } catch (err) {
            console.error('Error managing indexes:', err);
        }
    })
    .catch(err => console.error(err))
    .finally(() => mongoose.disconnect());
