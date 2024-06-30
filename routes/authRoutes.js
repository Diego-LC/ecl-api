// routes/authRoutes.js

const express = require('express');
const { register, login, forgotPassword, resetPassword } = require('../controllers/authController'); // Verifica la ruta aquí
const router = express.Router();

// Definir rutas
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset/:token', resetPassword);

module.exports = router;
