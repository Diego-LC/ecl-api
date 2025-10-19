const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const asyncHandler = require('../middleware/asyncHandler');
const EmailService = require('../services/EmailService');
const AuthService = require('../services/AuthService');
const ResponseBuilder = require('../utils/ResponseBuilder');
const {
    VALID_FRONTEND_PORTS,
    JWT_EXPIRATION,
    PASSWORD_RESET_EXPIRATION,
    BCRYPT_SALT_ROUNDS,
    RESET_TOKEN_BYTES
} = require('../config/auth');

exports.register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    const user = new User({
        name,
        email,
        password: await bcrypt.hash(password, BCRYPT_SALT_ROUNDS),
        role,
    });

    await user.save();
    res.status(201).json(ResponseBuilder.registerSuccess());
});

exports.login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await AuthService.validateCredentials(email, password);
        const token = AuthService.generateToken(user);

        res.status(200).json(ResponseBuilder.authSuccess(token, user));
    } catch (error) {
        if (error.message === 'Invalid credentials') {
            res.status(400).json(ResponseBuilder.invalidCredentials());
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});

exports.forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const frontendPort = req.headers['x-frontend-port'];

    // Validar el puerto recibido
    if (!VALID_FRONTEND_PORTS.includes(frontendPort)) {
        return res.status(400).json(ResponseBuilder.invalidFrontendPort());
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(404).json(ResponseBuilder.userNotFound());
    }

    const token = AuthService.generateResetToken();
    await AuthService.updateResetToken(user, token);

    await EmailService.sendPasswordResetEmail(user.email, token, frontendPort);
    res.status(200).json(ResponseBuilder.passwordResetEmailSent());
});


exports.resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        const user = await AuthService.verifyResetToken(token);
        await AuthService.updatePassword(user, password);

        res.status(200).json(ResponseBuilder.passwordResetSuccess());
    } catch (error) {
        if (error.message === 'Token is invalid or has expired') {
            res.status(400).json(ResponseBuilder.invalidToken());
        } else {
            res.status(500).json({ error: error.message });
        }
    }
});
