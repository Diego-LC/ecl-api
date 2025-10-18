const express = require('express');
const app = express();
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const cors = require('cors');
const { createCorsOptions } = require('./config/cors');

dotenv.config();

connectDB();

// Middleware
app.use('/uploads', express.static('uploads'));
app.use(express.json());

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
