// Mocks de dependencias externas
jest.mock('../models/User');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken', () => ({
    sign: jest.fn()
}));
jest.mock('nodemailer', () => ({
    createTransporter: jest.fn(() => ({
        sendMail: jest.fn().mockResolvedValue({ messageId: 'test-id' })
    })),
    createTransport: jest.fn(() => ({
        sendMail: jest.fn().mockResolvedValue({ messageId: 'test-id' })
    }))
}));
jest.mock('crypto', () => ({
    randomBytes: jest.fn(() => Buffer.from('mock-token'))
}));
jest.mock('../services/AuthService');
jest.mock('../utils/ResponseBuilder');

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const AuthService = require('../services/AuthService');
const ResponseBuilder = require('../utils/ResponseBuilder');

// Requerir el controlador después de haber seteado los mocks
const authController = require('../controllers/authController');

describe('Auth Controller', () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        // Configurar mocks para req y res
        mockReq = {
            body: {},
            params: {},
            headers: {}
        };

        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        // Configurar variables de entorno para tests
        process.env.JWT_SECRET = 'test-secret';
        process.env.CLAVE_CORREO = 'test-email-password';

        // Limpiar todos los mocks antes de cada test
        jest.clearAllMocks();

        // Configurar mocks de ResponseBuilder
        ResponseBuilder.registerSuccess = jest.fn().mockReturnValue({
            success: true,
            message: 'User registered successfully',
            data: null,
            timestamp: '2025-10-19T22:17:57.072Z',
            statusCode: 201
        });
        ResponseBuilder.authSuccess = jest.fn().mockReturnValue({
            success: true,
            message: 'Login successful',
            data: { token: 'jwt-token', role: 'voluntario', name: 'Juan Pérez' },
            timestamp: '2025-10-19T22:17:57.127Z',
            statusCode: 200
        });
        ResponseBuilder.invalidCredentials = jest.fn().mockReturnValue({
            success: false,
            message: 'Email o contraseña inválidos',
            errors: null,
            timestamp: '2025-10-19T22:17:57.132Z',
            statusCode: 401
        });
        ResponseBuilder.userAlreadyExists = jest.fn().mockReturnValue({
            success: false,
            message: 'User already exists',
            errors: null,
            timestamp: '2025-10-19T22:17:57.139Z',
            statusCode: 409
        });
        ResponseBuilder.userNotFound = jest.fn().mockReturnValue({
            success: false,
            message: 'User not found',
            errors: null,
            timestamp: '2025-10-19T22:17:57.145Z',
            statusCode: 404
        });
        ResponseBuilder.invalidFrontendPort = jest.fn().mockReturnValue({
            success: false,
            message: 'Invalid frontend port',
            errors: null,
            timestamp: '2025-10-19T22:17:57.148Z',
            statusCode: 400
        });
        ResponseBuilder.passwordResetEmailSent = jest.fn().mockReturnValue({
            success: true,
            message: 'Correo de recuperacion enviado',
            data: null,
            timestamp: '2025-10-19T22:17:57.141Z',
            statusCode: 200
        });
        ResponseBuilder.passwordResetSuccess = jest.fn().mockReturnValue({
            success: true,
            message: 'Se ha cambiado la contraseña',
            data: null,
            timestamp: '2025-10-19T22:17:57.153Z',
            statusCode: 200
        });
        ResponseBuilder.invalidToken = jest.fn().mockReturnValue({
            success: false,
            message: 'Token inválido o ha expirado',
            errors: null,
            timestamp: '2025-10-19T22:17:57.158Z',
            statusCode: 401
        });
        ResponseBuilder.serverError = jest.fn().mockImplementation((message) => ({
            success: false,
            message: message || 'Error interno del servidor',
            errors: null,
            timestamp: '2025-10-19T22:17:57.158Z',
            statusCode: 500
        }));

        // Configurar mocks de AuthService
        AuthService.validateCredentials = jest.fn();
        AuthService.generateToken = jest.fn();
        AuthService.generateResetToken = jest.fn().mockReturnValue('mock-reset-token');
        AuthService.updateResetToken = jest.fn();
        AuthService.verifyResetToken = jest.fn();
        AuthService.updatePassword = jest.fn();
        AuthService.registerUser = jest.fn();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('register', () => {
        it('debería registrar un usuario exitosamente', async () => {
            // Arrange
            const userData = {
                name: 'Juan Pérez',
                email: 'juan@example.com',
                password: 'password123',
                role: 'voluntario'
            };

            const savedUser = {
                _id: '507f1f77bcf86cd799439011',
                ...userData,
                password: 'hashed-password'
            };

            mockReq.body = userData;

            // Mock de AuthService
            AuthService.registerUser.mockResolvedValue(savedUser);

            // Act
            await authController.register(mockReq, mockRes);

            // Assert
            expect(AuthService.registerUser).toHaveBeenCalledWith(userData);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.registerSuccess());
            expect(ResponseBuilder.registerSuccess).toHaveBeenCalled();
        });

        it('debería retornar 409 si el email ya existe', async () => {
            // Arrange
            const userData = {
                name: 'Juan Pérez',
                email: 'juan@example.com',
                password: 'password123',
                role: 'voluntario'
            };

            mockReq.body = userData;

            const existingError = new Error('User already exists');
            existingError.statusCode = 409;

            AuthService.registerUser.mockRejectedValue(existingError);

            // Act
            await authController.register(mockReq, mockRes);

            // Assert
            expect(AuthService.registerUser).toHaveBeenCalledWith(userData);
            expect(mockRes.status).toHaveBeenCalledWith(409);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.userAlreadyExists());
            expect(ResponseBuilder.userAlreadyExists).toHaveBeenCalled();
        });

        it('debería manejar errores al registrar usuario', async () => {
            // Arrange
            const userData = {
                name: 'Juan Pérez',
                email: 'juan@example.com',
                password: 'password123',
                role: 'voluntario'
            };

            const errorMessage = 'Error de base de datos';
            mockReq.body = userData;

            // Mock de AuthService con error
            AuthService.registerUser.mockRejectedValue(new Error(errorMessage));

            // Act
            await authController.register(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('login', () => {
        it('debería hacer login exitosamente', async () => {
            // Arrange
            const loginData = {
                email: 'juan@example.com',
                password: 'password123'
            };

            const user = {
                _id: '507f1f77bcf86cd799439011',
                name: 'Juan Pérez',
                email: 'juan@example.com',
                password: 'hashed-password',
                role: 'voluntario'
            };

            const expectedToken = 'jwt-token';
            const expectedResponse = {
                token: expectedToken,
                role: 'voluntario',
                name: 'Juan Pérez'
            };

            mockReq.body = loginData;

            // Mock de AuthService
            AuthService.validateCredentials.mockResolvedValue(user);
            AuthService.generateToken.mockReturnValue(expectedToken);

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(AuthService.validateCredentials).toHaveBeenCalledWith('juan@example.com', 'password123');
            expect(AuthService.generateToken).toHaveBeenCalledWith(user);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.authSuccess(expectedToken, user));
            expect(ResponseBuilder.authSuccess).toHaveBeenCalledWith(expectedToken, user);
        });

        it('debería retornar error cuando usuario no existe', async () => {
            // Arrange
            const loginData = {
                email: 'usuario@inexistente.com',
                password: 'password123'
            };

            mockReq.body = loginData;

            // Mock de AuthService - usuario no encontrado
            AuthService.validateCredentials.mockRejectedValue(new Error('Invalid credentials'));

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(AuthService.validateCredentials).toHaveBeenCalledWith('usuario@inexistente.com', 'password123');
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.invalidCredentials());
            expect(ResponseBuilder.invalidCredentials).toHaveBeenCalled();
        });

        it('debería retornar error cuando contraseña es incorrecta', async () => {
            // Arrange
            const loginData = {
                email: 'juan@example.com',
                password: 'wrong-password'
            };

            const user = {
                _id: '507f1f77bcf86cd799439011',
                email: 'juan@example.com',
                password: 'hashed-password'
            };

            mockReq.body = loginData;

            // Mock de AuthService - contraseña incorrecta
            AuthService.validateCredentials.mockRejectedValue(new Error('Invalid credentials'));

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(AuthService.validateCredentials).toHaveBeenCalledWith('juan@example.com', 'wrong-password');
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.invalidCredentials());
            expect(ResponseBuilder.invalidCredentials).toHaveBeenCalled();
        });

        it('debería manejar errores internos', async () => {
            // Arrange
            const loginData = {
                email: 'juan@example.com',
                password: 'password123'
            };

            const errorMessage = 'Error de base de datos';
            mockReq.body = loginData;

            // Mock de AuthService con error no relacionado con credenciales
            AuthService.validateCredentials.mockRejectedValue(new Error('Database connection error'));

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.internalError('Database connection error'));
            expect(ResponseBuilder.internalError).toHaveBeenCalledWith('Database connection error');
        });
    });

    describe('forgotPassword', () => {
        it('debería enviar email de recuperación exitosamente', async () => {
            // Arrange
            const emailData = {
                email: 'juan@example.com'
            };

            const user = {
                _id: '507f1f77bcf86cd799439011',
                email: 'juan@example.com',
                save: jest.fn().mockResolvedValue(true)
            };

            mockReq.body = emailData;
            mockReq.headers['x-frontend-port'] = '4200';

            // Mock del modelo User
            User.findOne = jest.fn().mockResolvedValue(user);

            // Mock de crypto.randomBytes
            const mockBuffer = Buffer.from('mock-reset-token');
            mockBuffer.toString = jest.fn().mockReturnValue('mock-reset-token');
            crypto.randomBytes = jest.fn().mockReturnValue(mockBuffer);

            // Mock de nodemailer
            const mockSendMail = jest.fn().mockResolvedValue({ messageId: 'test-id' });
            nodemailer.createTransport = jest.fn(() => ({
                sendMail: mockSendMail
            }));

            // Act
            await authController.forgotPassword(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({ email: 'juan@example.com' });
            expect(AuthService.generateResetToken).toHaveBeenCalled();
            expect(AuthService.updateResetToken).toHaveBeenCalledWith(user, 'mock-reset-token');
            expect(nodemailer.createTransport).toHaveBeenCalled();
            expect(mockSendMail).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.passwordResetEmailSent());
            expect(ResponseBuilder.passwordResetEmailSent).toHaveBeenCalled();
        });

        it('debería retornar error cuando usuario no existe', async () => {
            // Arrange
            const emailData = {
                email: 'usuario@inexistente.com'
            };

            mockReq.body = emailData;
            mockReq.headers['x-frontend-port'] = '4200';

            // Mock del modelo User - usuario no encontrado
            User.findOne = jest.fn().mockResolvedValue(null);

            // Act
            await authController.forgotPassword(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({ email: 'usuario@inexistente.com' });
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.userNotFound());
            expect(ResponseBuilder.userNotFound).toHaveBeenCalled();
        });

        it('debería retornar error cuando puerto frontend es inválido', async () => {
            // Arrange
            const emailData = {
                email: 'juan@example.com'
            };

            mockReq.body = emailData;
            mockReq.headers['x-frontend-port'] = '9999'; // Puerto inválido

            // Act
            await authController.forgotPassword(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.invalidFrontendPort());
            expect(ResponseBuilder.invalidFrontendPort).toHaveBeenCalled();
        });

        it('debería manejar errores internos', async () => {
            // Arrange
            const emailData = {
                email: 'juan@example.com'
            };

            const errorMessage = 'Error de base de datos';
            mockReq.body = emailData;
            mockReq.headers['x-frontend-port'] = '4200';

            // Mock del modelo User con error
            User.findOne = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await authController.forgotPassword(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('resetPassword', () => {
        it('debería resetear contraseña exitosamente', async () => {
            // Arrange
            const resetData = {
                password: 'newPassword123'
            };

            const user = {
                _id: '507f1f77bcf86cd799439011',
                resetPasswordToken: 'valid-token',
                resetPasswordExpires: Date.now() + 3600000, // 1 hora en el futuro
                save: jest.fn().mockResolvedValue(true)
            };

            mockReq.params = { token: 'valid-token' };
            mockReq.body = resetData;

            // Mock de AuthService
            AuthService.verifyResetToken.mockResolvedValue(user);
            AuthService.updatePassword.mockResolvedValue(user);

            // Act
            await authController.resetPassword(mockReq, mockRes);

            // Assert
            expect(AuthService.verifyResetToken).toHaveBeenCalledWith('valid-token');
            expect(AuthService.updatePassword).toHaveBeenCalledWith(user, 'newPassword123');
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.passwordResetSuccess());
            expect(ResponseBuilder.passwordResetSuccess).toHaveBeenCalled();
        });

        it('debería retornar error cuando token es inválido o expirado', async () => {
            // Arrange
            const resetData = {
                password: 'newPassword123'
            };

            mockReq.params = { token: 'invalid-token' };
            mockReq.body = resetData;

            // Mock de AuthService - token inválido
            AuthService.verifyResetToken.mockRejectedValue(new Error('Token is invalid or has expired'));

            // Act
            await authController.resetPassword(mockReq, mockRes);

            // Assert
            expect(AuthService.verifyResetToken).toHaveBeenCalledWith('invalid-token');
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.invalidToken());
            expect(ResponseBuilder.invalidToken).toHaveBeenCalled();
        });

        it('debería manejar errores internos', async () => {
            // Arrange
            const resetData = {
                password: 'newPassword123'
            };

            const errorMessage = 'Error de base de datos';
            mockReq.params = { token: 'valid-token' };
            mockReq.body = resetData;

            // Mock de AuthService con error no relacionado con token
            AuthService.verifyResetToken.mockRejectedValue(new Error('Database connection error'));

            // Act
            await authController.resetPassword(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.internalError('Database connection error'));
            expect(ResponseBuilder.internalError).toHaveBeenCalledWith('Database connection error');
        });
    });
});
