const asyncHandler = require('../middleware/asyncHandler');
const EmailService = require('../services/EmailService');
const AuthService = require('../services/AuthService');
const User = require('../models/User');
const ResponseBuilder = require('../utils/ResponseBuilder');
const logger = require('../utils/logger');
const {
    VALID_FRONTEND_PORTS,
    VALID_FRONTEND_ORIGINS
} = require('../config/auth');

exports.register = asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    try {
        await AuthService.registerUser({ name, email, password, role });
        res.status(201).json(ResponseBuilder.registerSuccess());
    } catch (error) {
        if (error.message === 'User already exists' || error.statusCode === 409 || error.code === 11000) {
            return res.status(409).json(ResponseBuilder.userAlreadyExists());
        }
        throw error;
    }
});

exports.login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await AuthService.validateCredentials(email, password);
        const token = AuthService.generateToken(user);

        res.status(200).json(ResponseBuilder.authSuccess(token, user));
    } catch (error) {
        if (error.message === 'Invalid credentials') {
            res.status(401).json(ResponseBuilder.invalidCredentials());
        } else {
            res.status(500).json(ResponseBuilder.internalError(error.message));
        }
    }
});

const buildOrigin = (req) => {
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.headers['x-forwarded-host'] || req.headers.host || '';
    if (!host) return undefined;
    return `${proto}://${host}`.replace(/\/$/, '');
};

const extractPathFromReferer = (referer) => {
    if (!referer) return undefined;
    try {
        const url = new URL(referer);
        const firstSegment = url.pathname.split('/').filter(Boolean)[0];
        return firstSegment ? `/${firstSegment}` : '/';
    } catch {
        return undefined;
    }
};

exports.forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const frontendPort = req.headers['x-frontend-port'];
    const frontendOrigin = req.headers['x-frontend-origin'] || buildOrigin(req);
    const frontendPath = req.headers['x-frontend-path'] || extractPathFromReferer(req.headers.referer);

    logger.debug(`(AuthController) Info de url del frontend: ${frontendOrigin}, port: ${frontendPort}, path: ${frontendPath}`);

    // Validar origen o puerto (compatibilidad con dev)
    const hasValidOrigin = frontendOrigin
        ? (VALID_FRONTEND_ORIGINS.length === 0 || VALID_FRONTEND_ORIGINS.includes(frontendOrigin))
        : false;

    const hasValidPort = frontendPort
        ? VALID_FRONTEND_PORTS.includes(frontendPort)
        : false;

    logger.debug({
        frontendOrigin,
        frontendPath,
        frontendPort,
        hasValidOrigin,
        hasValidPort,
        ip: req.ip
    }, 'Forgot password frontend info');

    if (!hasValidOrigin && !hasValidPort) {
        return res.status(400).json(ResponseBuilder.invalidFrontendPort());
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(404).json(ResponseBuilder.userNotFound());
    }

    const token = AuthService.generateResetToken();
    await AuthService.updateResetToken(user, token);

    await EmailService.sendPasswordResetEmail(user.email, token, {
        frontendPort,
        frontendOrigin,
        frontendPath
    });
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
            res.status(401).json(ResponseBuilder.invalidToken());
        } else {
            res.status(500).json(ResponseBuilder.internalError(error.message));
        }
    }
});
