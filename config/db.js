const mongoose = require('mongoose');
const dotenv = require('dotenv');
const logger = require('../utils/logger');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        logger.info('MongoDB Connected');
    } catch (err) {
        logger.error({ err }, 'Error connecting to MongoDB');
        const errorToThrow = err instanceof Error ? err : new Error('MongoDB connection failed');
        // Solo salir en producción, no en testing
        if (process.env.NODE_ENV !== 'test') {
            process.exit(1);
        } else {
            // En testing, lanzar el error para que las pruebas puedan capturarlo
            throw errorToThrow;
        }
    }
};

module.exports = connectDB;
