// routes/authRoutes.js

const express = require('express');
const { register, login, forgotPassword, resetPassword } = require('../controllers/authController');
const {
    validateUserRegistration,
    validateUserLogin,
    validatePasswordRecovery,
    validatePasswordReset
} = require('../middleware/validation');
const router = express.Router();

// Definir rutas con validación
router.post('/register', validateUserRegistration, register);
router.post('/login', validateUserLogin, login);
router.post('/forgot-password', validatePasswordRecovery, forgotPassword);
router.post('/reset/:token', validatePasswordReset, resetPassword);

module.exports = router;
