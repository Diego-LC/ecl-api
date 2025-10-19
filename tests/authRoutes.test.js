const request = require('supertest');
const createTestApp = require('./utils/createTestApp');


// Mock del controlador ANTES de requerir las rutas
jest.doMock('../controllers/authController', () => ({
    register: jest.fn((req, res) => res.status(201).json({ message: 'User registered successfully' })),
    login: jest.fn((req, res) => res.status(200).json({ token: 'mock-token', role: 'voluntario', name: 'Test User' })),
    forgotPassword: jest.fn((req, res) => res.status(200).json({ message: 'Correo de recuperacion enviado' })),
    resetPassword: jest.fn((req, res) => res.status(200).json({ message: 'Se ha cambiado la contraseña' }))
}));

const authRoutes = require('../routes/authRoutes');

// Crear aplicación Express simple para testing usando el helper
const app = createTestApp((app) => {
    app.use('/auth', authRoutes);
});

const authController = require('../controllers/authController');

describe('Auth Routes', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /auth/register', () => {
        it('debería registrar un usuario correctamente', async () => {
            const userData = {
                name: 'JuanPerez',
                email: 'juan@example.com',
                password: 'Password123',
                role: 'voluntario'
            };

            const response = await request(app)
                .post('/auth/register')
                .send(userData)
                .expect(201);

            expect(response.body).toEqual({ message: 'User registered successfully' });
            expect(authController.register).toHaveBeenCalledTimes(1);
        });
    });

    describe('POST /auth/login', () => {
        it('debería hacer login correctamente', async () => {
            const loginData = {
                email: 'juan@example.com',
                password: 'Password123'
            };

            const response = await request(app)
                .post('/auth/login')
                .send(loginData)
                .expect(200);

            expect(response.body).toHaveProperty('token', 'mock-token');
            expect(response.body).toHaveProperty('role', 'voluntario');
            expect(response.body).toHaveProperty('name', 'Test User');
            expect(authController.login).toHaveBeenCalledTimes(1);
        });
    });

    describe('POST /auth/forgot-password', () => {
        it('debería enviar email de recuperación correctamente', async () => {
            const emailData = {
                email: 'juan@example.com'
            };

            const response = await request(app)
                .post('/auth/forgot-password')
                .set('x-frontend-port', '4200')
                .send(emailData)
                .expect(200);

            expect(response.body).toEqual({ message: 'Correo de recuperacion enviado' });
            expect(authController.forgotPassword).toHaveBeenCalledTimes(1);
        });
    });

    describe('POST /auth/reset/:token', () => {
        it('debería resetear contraseña correctamente', async () => {
            const resetData = {
                password: 'NewPassword123'
            };

            const response = await request(app)
                .post('/auth/reset/valid-token')
                .send(resetData)
                .expect(200);

            expect(response.body).toEqual({ message: 'Se ha cambiado la contraseña' });
            expect(authController.resetPassword).toHaveBeenCalledTimes(1);
        });
    });

    describe('Validación de rutas', () => {
        it('debería tener todas las rutas definidas correctamente', async () => {
            // Verificar que las rutas existen haciendo requests con datos válidos
            await request(app).post('/auth/register')
                .send({ name: 'TestUser', email: 'test@example.com', password: 'TestPassword123', role: 'voluntario' })
                .expect(201);
            await request(app).post('/auth/login')
                .send({ email: 'test@example.com', password: 'TestPassword123' })
                .expect(200);
            await request(app).post('/auth/forgot-password')
                .set('x-frontend-port', '4200')
                .send({ email: 'test@example.com' })
                .expect(200);
            await request(app).post('/auth/reset/token')
                .send({ password: 'NewPassword123' })
                .expect(200);
        });

        it('debería usar el prefijo /auth correctamente', async () => {
            const response = await request(app)
                .post('/auth/register')
                .send({
                    name: 'TestUser',
                    email: 'test@example.com',
                    password: 'TestPassword123',
                    role: 'voluntario'
                });

            expect(response.status).toBe(201);
        });
    });
});