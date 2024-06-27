// routes/authRoutes.js

const express = require('express');
const { register, login } = require('../controllers/authController'); // Verifica la ruta aquí
const router = express.Router();

// Definir rutas
router.post('/register', register);
router.post('/login', login);

module.exports = router;
