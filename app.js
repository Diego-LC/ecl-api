const express = require('express');
const app = express();
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const cors = require('cors');
const pinoHttp = require('pino-http');
const { createCorsOptions } = require('./config/cors');
const { UPLOADS_DIR } = require('./config/maps');
const logger = require('./utils/logger');

dotenv.config();

connectDB();

// Middleware
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.json());

// HTTP logging with Pino
app.use(pinoHttp({
    logger,
    autoLogging: process.env.LOG_HTTP !== 'false' && process.env.NODE_ENV !== 'test',
    customLogLevel: (res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
    },
    serializers: {
        req: (req) => ({
            method: req.method,
            url: req.url,
            remoteAddress: req.ip,
            userAgent: req.headers['user-agent'],
        }),
        res: (res) => ({
            statusCode: res.statusCode,
        }),
    },
}));

// Configuración CORS reutilizable y configurable
app.use(cors(createCorsOptions()));

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const mapRoutes = require('./routes/mapRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/maps', mapRoutes);

module.exports = app;
