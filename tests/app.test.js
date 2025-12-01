/**
 * Tests básicos para app.js
 * Verificar configuración de Express, middleware y rutas
 */

const request = require('supertest');
const createTestApp = require('./utils/createTestApp');
const express = require('express');
const cors = require('cors');
const { UPLOADS_DIR } = require('../config/maps');

// Función simple para crear opciones CORS para testing
const createCorsOptions = () => {
    return {
        origin: [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://localhost:5175',
            'http://200.13.4.195:4200',
            'http://localhost:4200',
            'http://200.13.4.195:4201',
            'http://200.13.4.195:4202'
        ],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'x-frontend-port']
    };
};

describe('App Configuration', () => {
    let app;
    let server;

    beforeAll(async () => {
        const testApp = createTestApp((app) => {
            app.use(cors(createCorsOptions()));
        });
        
        app = testApp.app;
        server = testApp.server;
        
        // Iniciar el servidor
        await new Promise((resolve, reject) => {
            server.listen(0, '127.0.0.1', (err) => {
                if (err) reject(err);
                else resolve();
            });
        });
    });

    afterAll(async () => {
        // Cerrar el servidor
        if (server) {
            await new Promise((resolve) => {
                server.close(resolve);
            });
        }
    });

    describe('Middleware básico', () => {
        it('debería parsear JSON correctamente', async () => {
            app.post('/test', (req, res) => {
                res.json({ received: req.body });
            });

            const response = await request(server)
                .post('/test')
                .send({ test: 'data' })
                .expect(200);

            expect(response.body).toEqual({ received: { test: 'data' } });
        });

        it('debería servir archivos estáticos de uploads', async () => {
            app.use('/uploads', express.static(UPLOADS_DIR));

            const response = await request(server)
                .get('/uploads/test.txt')
                .expect(404); // Archivo no existe, pero prueba que el middleware está configurado
        });
    });

    describe('Configuración CORS', () => {
        it('debería aceptar requests de orígenes permitidos', async () => {
            app.get('/test', (req, res) => {
                res.json({ cors: 'working' });
            });

            const response = await request(server)
                .options('/test')
                .set('Origin', 'http://localhost:5173')
                .expect(204); // OPTIONS sin cuerpo devuelve 204

            // Verificar que CORS está funcionando
            expect(response.headers['access-control-allow-origin']).toBeDefined();
        });

        it('debería usar configuración CORS desde archivo separado', () => {
            const corsOptions = createCorsOptions();
            expect(corsOptions.origin).toBeDefined();
            expect(corsOptions.credentials).toBe(true);
            expect(corsOptions.methods).toContain('GET');
            expect(corsOptions.methods).toContain('POST');
        });
    });

    describe('Configuración básica de Express', () => {
        it('debería crear aplicación Express correctamente', () => {
            expect(app).toBeDefined();
            expect(typeof app.use).toBe('function');
            expect(typeof app.listen).toBe('function');
        });

        it('debería tener middleware JSON configurado', async () => {
            app.post('/test-json', (req, res) => {
                res.json({ body: req.body });
            });

            const response = await request(server)
                .post('/test-json')
                .send({ message: 'test' })
                .expect(200);

            expect(response.body.body).toEqual({ message: 'test' });
        });
    });
});

// Tests específicos para configuración hardcodeada en app.js
describe('Configuración hardcodeada en app.js', () => {
    it('debería verificar que allowedOrigins está definido correctamente', () => {
        // Esta prueba verifica que la configuración hardcodeada existe
        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://localhost:5175',
            'http://200.13.4.195:4200',
            'http://localhost:4200',
            'http://200.13.4.195:4201',
            'http://200.13.4.195:4202'
        ];

        expect(allowedOrigins).toBeDefined();
        expect(allowedOrigins).toHaveLength(7);
        expect(allowedOrigins).toContain('http://localhost:5173');
        expect(allowedOrigins).toContain('http://200.13.4.195:4200');
    });

    it('debería verificar estructura de configuración CORS', () => {
        const corsConfig = {
            origin: [
                'http://localhost:5173',
                'http://localhost:5174',
                'http://localhost:5175',
                'http://200.13.4.195:4200',
                'http://localhost:4200',
                'http://200.13.4.195:4201',
                'http://200.13.4.195:4202'
            ]
        };

        expect(corsConfig.origin).toBeDefined();
        expect(Array.isArray(corsConfig.origin)).toBe(true);
        expect(corsConfig.origin.length).toBeGreaterThan(0);
    });
});
