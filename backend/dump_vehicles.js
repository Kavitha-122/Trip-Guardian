import mongoose from 'mongoose';

mongoose.connect('mongodb://localhost:27017/trip-guardian')
    .then(async () => {
        try {
            const vehicles = await mongoose.connection.collection('vehicles').find().toArray();
            console.log(JSON.stringify(vehicles, null, 2));
        } catch (e) {
            console.error(e);
        } finally {
            mongoose.disconnect();
        }
    })
    .catch(console.error);
