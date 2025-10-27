const AuthService = require('../services/AuthService');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

// Mock environment variables
process.env.JWT_SECRET = 'test-jwt-secret';

describe('AuthService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('registerUser', () => {
        it('should create and save a new user successfully', async () => {
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                role: 'admin'
            };

            // Mock User.findOne to return null (user doesn't exist)
            User.findOne = jest.fn().mockResolvedValue(null);

            // Mock bcrypt.hash
            bcrypt.hash = jest.fn().mockResolvedValue('hashedPassword');

            // Mock User constructor
            // Mock the User constructor
            const mockUserInstance = {
                ...userData,
                password: 'hashedPassword',
                save: jest.fn().mockResolvedValue({
                    _id: 'userId',
                    ...userData,
                    password: 'hashedPassword'
                })
            };
            jest.mock('../models/User', () => ({
                __esModule: true,
                default: jest.fn(() => mockUserInstance)
            }));

            const result = await AuthService.registerUser(userData);

            expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
            expect(bcrypt.hash).toHaveBeenCalledWith(userData.password, 12); // BCRYPT_SALT_ROUNDS = 12
            expect(mockUser.save).toHaveBeenCalled();
            expect(result).toEqual({
                _id: 'userId',
                ...userData,
                password: 'hashedPassword'
            });
        });

        it('should throw error if user already exists', async () => {
            const userData = {
                name: 'Test User',
                email: 'existing@example.com',
                password: 'password123',
                role: 'admin'
            };

            // Mock User.findOne to return existing user
            User.findOne = jest.fn().mockResolvedValue({ email: userData.email });

            await expect(AuthService.registerUser(userData)).rejects.toThrow('User already exists');
            expect(User.findOne).toHaveBeenCalledWith({ email: userData.email });
        });

        it('should hash the password before saving', async () => {
            const userData = {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                role: 'admin'
            };

            User.findOne = jest.fn().mockResolvedValue(null);
            bcrypt.hash = jest.fn().mockResolvedValue('hashedPassword');

            const mockUser = {
                ...userData,
                password: 'hashedPassword',
                save: jest.fn().mockResolvedValue({
                    _id: 'userId',
                    ...userData,
                    password: 'hashedPassword'
                })
            };
            User.mockImplementation(() => mockUser);

            await AuthService.registerUser(userData);

            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 12);
            expect(mockUser.password).toBe('hashedPassword');
        });
    });

    describe('validateCredentials', () => {
        it('should validate correct credentials', async () => {
            const email = 'test@example.com';
            const password = 'password123';
            const mockUser = {
                _id: 'userId',
                email,
                password: 'hashedPassword'
            };

            User.findOne = jest.fn().mockResolvedValue(mockUser);
            bcrypt.compare = jest.fn().mockResolvedValue(true);

            const result = await AuthService.validateCredentials(email, password);

            expect(User.findOne).toHaveBeenCalledWith({ email });
            expect(bcrypt.compare).toHaveBeenCalledWith(password, mockUser.password);
            expect(result).toBe(mockUser);
        });

        it('should throw error for non-existent user', async () => {
            User.findOne = jest.fn().mockResolvedValue(null);

            await expect(AuthService.validateCredentials('nonexistent@example.com', 'password'))
                .rejects.toThrow('Invalid credentials');
        });

        it('should throw error for wrong password', async () => {
            const mockUser = {
                _id: 'userId',
                email: 'test@example.com',
                password: 'hashedPassword'
            };

            User.findOne = jest.fn().mockResolvedValue(mockUser);
            bcrypt.compare = jest.fn().mockResolvedValue(false);

            await expect(AuthService.validateCredentials('test@example.com', 'wrongpassword'))
                .rejects.toThrow('Invalid credentials');
        });
    });

    describe('generateToken', () => {
        it('should generate a JWT token', () => {
            const mockUser = {
                _id: 'userId',
                role: 'admin'
            };

            const token = AuthService.generateToken(mockUser);

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            // Note: In a real test, you'd verify the token content by decoding it
        });
    });

    describe('generateResetToken', () => {
        it('should generate a reset token', () => {
            const token = AuthService.generateResetToken();

            expect(token).toBeDefined();
            expect(typeof token).toBe('string');
            expect(token.length).toBeGreaterThan(0);
        });
    });

    describe('updateResetToken', () => {
        it('should update user reset token and expiration', async () => {
            const mockUser = {
                resetPasswordToken: '',
                resetPasswordExpires: null,
                save: jest.fn().mockResolvedValue(true)
            };
            const token = 'resetToken123';

            const result = await AuthService.updateResetToken(mockUser, token);

            expect(mockUser.resetPasswordToken).toBe(token);
            expect(mockUser.resetPasswordExpires).toBeGreaterThan(Date.now());
            expect(mockUser.save).toHaveBeenCalled();
            expect(result).toBe(true);
        });
    });

    describe('verifyResetToken', () => {
        it('should verify valid reset token', async () => {
            const mockUser = {
                _id: 'userId',
                resetPasswordToken: 'validToken',
                resetPasswordExpires: new Date(Date.now() + 3600000) // 1 hour from now
            };

            User.findOne = jest.fn().mockResolvedValue(mockUser);

            const result = await AuthService.verifyResetToken('validToken');

            expect(User.findOne).toHaveBeenCalledWith({
                resetPasswordToken: 'validToken',
                resetPasswordExpires: { $gt: expect.any(Number) }
            });
            expect(result).toBe(mockUser);
        });

        it('should throw error for invalid or expired token', async () => {
            User.findOne = jest.fn().mockResolvedValue(null);

            await expect(AuthService.verifyResetToken('invalidToken'))
                .rejects.toThrow('Token is invalid or has expired');
        });
    });

    describe('updatePassword', () => {
        it('should update user password and clear reset fields', async () => {
            const mockUser = {
                password: 'oldHashedPassword',
                resetPasswordToken: 'oldToken',
                resetPasswordExpires: new Date(),
                save: jest.fn().mockResolvedValue(true)
            };
            const newPassword = 'newPassword123';

            bcrypt.hash = jest.fn().mockResolvedValue('newHashedPassword');

            const result = await AuthService.updatePassword(mockUser, newPassword);

            expect(bcrypt.hash).toHaveBeenCalledWith(newPassword, 10);
            expect(mockUser.password).toBe('newHashedPassword');
            expect(mockUser.resetPasswordToken).toBeUndefined();
            expect(mockUser.resetPasswordExpires).toBeUndefined();
            expect(mockUser.save).toHaveBeenCalled();
            expect(result).toBe(true);
        });
    });
});