const express = require('express');
const app = express();
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const cors = require('cors');
dotenv.config();

// Connect to MongoDB
connectDB();

// Middleware
app.use('/uploads', express.static('uploads'));
app.use(express.json());
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://200.13.4.195:4200',
    'http://200.13.4.195:4201',
    'http://200.13.4.195:4202'
];

app.use(cors({
    origin: allowedOrigins
}));
// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const mapRoutes = require('./routes/mapRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/maps', mapRoutes);

module.exports = app;
