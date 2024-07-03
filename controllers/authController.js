const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

exports.register = async (req, res) => {
    const { name, email, password, role } = req.body;

    try {
        const user = new User({
            name,
            email,
            password: await bcrypt.hash(password, 10),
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

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(200).json({ token , role: user.role, name: user.name});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    const frontendPort = req.headers['x-frontend-port']; // Obtener el puerto del frontend desde la cabecera

    // Validar el puerto recibido
    const validPorts = ['4200', '4201', '4202'];
    if (!validPorts.includes(frontendPort)) {
        return res.status(400).json({ message: 'Invalid frontend port' });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const token = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = token;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hora

        await user.save();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 's.lefiqueo01@ufromail.cl',
                pass: process.env.CLAVE_CORREO
            }
        });

        const mailOptions = {
            to: user.email, 
            from: 's.lefiqueo01@ufromail.cl',
            subject: 'Restablecer contraseña',
            text: `Ve al siguiente link para restablecer tu contraseña: http://200.13.4.195:${frontendPort}/reset/${token}`
        };

        await transporter.sendMail(mailOptions);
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

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();
        res.status(200).json({ message: 'Se ha cambiado la contraseña' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
