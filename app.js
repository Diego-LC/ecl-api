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

// Prometheus Metrics
const client = require('prom-client');
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ timeout: 5000 });

const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

// Middleware to measure request duration
app.use((req, res, next) => {
  const end = httpRequestDurationMicroseconds.startTimer();
  res.on('finish', () => {
    // Construir la ruta completa incluyendo el prefijo (baseUrl)
    const routePath = req.route ? (req.baseUrl + req.route.path) : req.path;
    end({ 
        method: req.method, 
        route: routePath, 
        code: res.statusCode 
    });
  });
  next();
});

// Metrics Endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// Middleware
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.json());

// HTTP logging with Pino
app.use(pinoHttp({
    logger,
    autoLogging: process.env.LOG_HTTP !== 'false' && process.env.NODE_ENV !== 'test',
    customLogLevel: (req, res, err) => {
        if (res.statusCode === 404 && req.url.startsWith('/uploads/')) return 'silent';
        if (res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400 && res.statusCode < 500) return 'warn';
        if (err) return 'error';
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

const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);

module.exports = app;
