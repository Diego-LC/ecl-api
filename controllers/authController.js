const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const EmailService = require('../services/EmailService');
const {
    VALID_FRONTEND_PORTS,
    JWT_EXPIRATION,
    PASSWORD_RESET_EXPIRATION,
    BCRYPT_SALT_ROUNDS,
    RESET_TOKEN_BYTES
} = require('../config/auth');

exports.register = async (req, res) => {
    const { name, email, password, role } = req.body;

    try {
        const user = new User({
            name,
            email,
            password: await bcrypt.hash(password, BCRYPT_SALT_ROUNDS),
            role,
        });

        await user.save();
        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: JWT_EXPIRATION });
        res.status(200).json({ token , role: user.role, name: user.name});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    const frontendPort = req.headers['x-frontend-port'];

    // Validar el puerto recibido
    if (!VALID_FRONTEND_PORTS.includes(frontendPort)) {
        return res.status(400).json({ message: 'Invalid frontend port' });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const token = crypto.randomBytes(RESET_TOKEN_BYTES).toString('hex');
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + PASSWORD_RESET_EXPIRATION;

        await user.save();

        await EmailService.sendPasswordResetEmail(user.email, token, frontendPort);
        res.status(200).json({ message: 'Correo de recuperacion enviado' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Token is invalid or has expired' });
        }

        user.password = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();
        res.status(200).json({ message: 'Se ha cambiado la contraseña' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
