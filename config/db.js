const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
    } catch (err) {
        console.error(err.message);
        // Solo salir en producción, no en testing
        if (process.env.NODE_ENV !== 'test') {
            process.exit(1);
        } else {
            // En testing, lanzar el error para que las pruebas puedan capturarlo
            throw err;
        }
    }
};

module.exports = connectDB;
