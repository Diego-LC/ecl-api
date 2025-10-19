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

const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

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

            // Mock del modelo User
            const mockSave = jest.fn().mockResolvedValue(savedUser);
            User.mockImplementation(() => ({
                save: mockSave
            }));

            // Mock de bcrypt.hash
            bcrypt.hash = jest.fn().mockResolvedValue('hashed-password');

            // Act
            await authController.register(mockReq, mockRes);

            // Assert
            expect(User).toHaveBeenCalledWith({
                name: 'Juan Pérez',
                email: 'juan@example.com',
                password: 'hashed-password',
                role: 'voluntario'
            });
            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
            expect(mockSave).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'User registered successfully'
            });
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

            // Mock del modelo User con error
            const mockSave = jest.fn().mockRejectedValue(new Error(errorMessage));
            User.mockImplementation(() => ({
                save: mockSave
            }));

            bcrypt.hash = jest.fn().mockResolvedValue('hashed-password');

            // Act
            await authController.register(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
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

            // Mock del modelo User
            User.findOne = jest.fn().mockResolvedValue(user);

            // Mock de bcrypt.compare
            bcrypt.compare = jest.fn().mockResolvedValue(true);

            // Mock de jwt.sign
            jwt.sign = jest.fn().mockReturnValue(expectedToken);

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({ email: 'juan@example.com' });
            expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed-password');
            expect(jwt.sign).toHaveBeenCalledWith(
                { id: user._id, role: user.role },
                'test-secret',
                { expiresIn: '1h' }
            );
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(expectedResponse);
        });

        it('debería retornar error cuando usuario no existe', async () => {
            // Arrange
            const loginData = {
                email: 'usuario@inexistente.com',
                password: 'password123'
            };

            mockReq.body = loginData;

            // Mock del modelo User - usuario no encontrado
            User.findOne = jest.fn().mockResolvedValue(null);

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({ email: 'usuario@inexistente.com' });
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Invalid credentials'
            });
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

            // Mock del modelo User
            User.findOne = jest.fn().mockResolvedValue(user);

            // Mock de bcrypt.compare - contraseña incorrecta
            bcrypt.compare = jest.fn().mockResolvedValue(false);

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({ email: 'juan@example.com' });
            expect(bcrypt.compare).toHaveBeenCalledWith('wrong-password', 'hashed-password');
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Invalid credentials'
            });
        });

        it('debería manejar errores internos', async () => {
            // Arrange
            const loginData = {
                email: 'juan@example.com',
                password: 'password123'
            };

            const errorMessage = 'Error de base de datos';
            mockReq.body = loginData;

            // Mock del modelo User con error
            User.findOne = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await authController.login(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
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
            expect(crypto.randomBytes).toHaveBeenCalledWith(20);
            expect(user.resetPasswordToken).toBe('mock-reset-token');
            expect(user.resetPasswordExpires).toBeDefined();
            expect(user.save).toHaveBeenCalled();
            expect(nodemailer.createTransport).toHaveBeenCalled();
            expect(mockSendMail).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Correo de recuperacion enviado'
            });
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
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'User not found'
            });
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
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Invalid frontend port'
            });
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
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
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

            // Mock del modelo User
            User.findOne = jest.fn().mockResolvedValue(user);

            // Mock de bcrypt.hash
            bcrypt.hash = jest.fn().mockResolvedValue('new-hashed-password');

            // Act
            await authController.resetPassword(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({
                resetPasswordToken: 'valid-token',
                resetPasswordExpires: { $gt: expect.any(Number) }
            });
            expect(bcrypt.hash).toHaveBeenCalledWith('newPassword123', 10);
            expect(user.password).toBe('new-hashed-password');
            expect(user.resetPasswordToken).toBeUndefined();
            expect(user.resetPasswordExpires).toBeUndefined();
            expect(user.save).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Se ha cambiado la contraseña'
            });
        });

        it('debería retornar error cuando token es inválido o expirado', async () => {
            // Arrange
            const resetData = {
                password: 'newPassword123'
            };

            mockReq.params = { token: 'invalid-token' };
            mockReq.body = resetData;

            // Mock del modelo User - token inválido
            User.findOne = jest.fn().mockResolvedValue(null);

            // Act
            await authController.resetPassword(mockReq, mockRes);

            // Assert
            expect(User.findOne).toHaveBeenCalledWith({
                resetPasswordToken: 'invalid-token',
                resetPasswordExpires: { $gt: expect.any(Number) }
            });
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
                message: 'Token is invalid or has expired'
            });
        });

        it('debería manejar errores internos', async () => {
            // Arrange
            const resetData = {
                password: 'newPassword123'
            };

            const errorMessage = 'Error de base de datos';
            mockReq.params = { token: 'valid-token' };
            mockReq.body = resetData;

            // Mock del modelo User con error
            User.findOne = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await authController.resetPassword(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
        });
    });
});