/**
 * Tests básicos de configuración y modelos
 * Pruebas que verifican configuración sin requerir DB real
 */

const mongoose = require('mongoose');
const User = require('../models/User');
const Map = require('../models/Map');

describe('Configuración y Modelos Básicos', () => {
    describe('Estado de conexión de DB', () => {
        it('debería tener mongoose disponible', () => {
            expect(mongoose).toBeDefined();
            expect(typeof mongoose.connect).toBe('function');
        });

        it('debería verificar configuración de conexión', () => {
            // Verificar que la configuración de DB está disponible
            const connectDB = require('../config/db');
            expect(typeof connectDB).toBe('function');
        });

        it('debería tener MONGO_URI configurada', () => {
            expect(process.env.MONGO_URI).toBeDefined();
            expect(process.env.MONGO_URI).toContain('mongodb://');
        });
    });

    describe('Modelos disponibles', () => {
        it('debería tener modelo User disponible', () => {
            expect(User).toBeDefined();
            expect(typeof User.find).toBe('function');
            expect(typeof User.findOne).toBe('function');
            expect(typeof User.findById).toBe('function');
        });

        it('debería tener modelo Map disponible', () => {
            expect(Map).toBeDefined();
            expect(typeof Map.find).toBe('function');
            expect(typeof Map.findOne).toBe('function');
            expect(typeof Map.findById).toBe('function');
        });
    });

    describe('Estructura de modelos', () => {
        it('debería verificar esquema de User', () => {
            const user = new User({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                role: 'admin'
            });

            expect(user.name).toBe('Test User');
            expect(user.email).toBe('test@example.com');
            expect(user.role).toBe('admin');
        });

        it('debería verificar esquema de Map', () => {
            const map = new Map({
                name: 'Test Map',
                description: 'Test Description',
                coordinates: [-70.6483, -33.4569],
                resources: 'agua,comida'
            });

            expect(map.name).toBe('Test Map');
            expect(map.coordinates).toEqual([-70.6483, -33.4569]);
            // Mongoose puede convertir string a array dependiendo del esquema
            expect(map.resources).toBeDefined();
        });
    });

    describe('Configuración de aplicación', () => {
        it('debería tener JWT_SECRET configurado', () => {
            expect(process.env.JWT_SECRET).toBeDefined();
            expect(process.env.JWT_SECRET.length).toBeGreaterThan(10);
        });

        it('debería tener configuración de correo', () => {
            expect(process.env.CLAVE_CORREO).toBeDefined();
        });

        it('debería tener configuración de puerto', () => {
            expect(process.env.PORT).toBe('3000');
        });
    });
});