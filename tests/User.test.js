const mongoose = require('mongoose');
const User = require('../models/User');

// Mock de mongoose para evitar conexión real a BD
jest.mock('mongoose', () => ({
    Schema: jest.fn().mockImplementation((definition, options) => ({
        definition,
        options,
        // Mock de métodos de esquema
        pre: jest.fn(),
        post: jest.fn(),
        index: jest.fn(),
        virtual: jest.fn(),
        plugin: jest.fn()
    })),
    model: jest.fn().mockReturnValue({
        // Mock de métodos del modelo
        find: jest.fn(),
        findOne: jest.fn(),
        findById: jest.fn(),
        findByIdAndUpdate: jest.fn(),
        findByIdAndDelete: jest.fn(),
        create: jest.fn(),
        save: jest.fn()
    })
}));

describe('User Model', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('Schema Definition', () => {
        it('debería tener los campos requeridos definidos correctamente', () => {
            // Verificar que el esquema se define con los campos correctos
            expect(mongoose.Schema).toHaveBeenCalledWith(
                expect.objectContaining({
                    name: { type: String, required: true },
                    email: { type: String, required: true, unique: true },
                    password: { type: String, required: true },
                    role: {
                        type: String,
                        enum: ['voluntario', 'creador', 'admin'],
                        required: true
                    },
                    resetPasswordToken: String,
                    resetPasswordExpires: Date
                }),
                expect.objectContaining({
                    timestamps: true
                })
            );
        });

        it('debería tener timestamps habilitados', () => {
            // Verificar que se llama con la opción timestamps: true
            expect(mongoose.Schema).toHaveBeenCalledWith(
                expect.any(Object),
                expect.objectContaining({
                    timestamps: true
                })
            );
        });
    });

    describe('Validaciones de campos requeridos', () => {
        it('debería requerir el campo name', () => {
            // Esta prueba verifica que el esquema define name como requerido
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.name).toEqual({ type: String, required: true });
        });

        it('debería requerir el campo email', () => {
            // Verificar que email es requerido y único
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.email).toEqual({
                type: String,
                required: true,
                unique: true
            });
        });

        it('debería requerir el campo password', () => {
            // Verificar que password es requerido
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.password).toEqual({ type: String, required: true });
        });

        it('debería requerir el campo role', () => {
            // Verificar que role es requerido y tiene enum válido
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.role).toEqual({
                type: String,
                enum: ['voluntario', 'creador', 'admin'],
                required: true
            });
        });
    });

    describe('Validaciones de enum de roles', () => {
        it('debería aceptar rol "voluntario"', () => {
            // Verificar que "voluntario" está en el enum
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.role.enum).toContain('voluntario');
        });

        it('debería aceptar rol "creador"', () => {
            // Verificar que "creador" está en el enum
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.role.enum).toContain('creador');
        });

        it('debería aceptar rol "admin"', () => {
            // Verificar que "admin" está en el enum
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.role.enum).toContain('admin');
        });

        it('debería tener exactamente 3 roles válidos', () => {
            // Verificar que solo hay 3 roles en el enum
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.role.enum).toHaveLength(3);
        });
    });

    describe('Campos opcionales', () => {
        it('debería tener resetPasswordToken como campo opcional', () => {
            // Verificar que resetPasswordToken es String opcional
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.resetPasswordToken).toBe(String);
        });

        it('debería tener resetPasswordExpires como campo opcional', () => {
            // Verificar que resetPasswordExpires es Date opcional
            const schemaCall = mongoose.Schema.mock.calls[0];
            const schemaDefinition = schemaCall[0];

            expect(schemaDefinition.resetPasswordExpires).toBe(Date);
        });
    });

    describe('Modelo creado correctamente', () => {
        it('debería crear el modelo con el nombre correcto', () => {
            // Verificar que mongoose.model se llama con 'User'
            expect(mongoose.model).toHaveBeenCalledWith('User', expect.any(Object));
        });

        it('debería exportar el modelo correctamente', () => {
            // Verificar que el modelo se exporta
            expect(User).toBeDefined();
        });
    });

    describe('Campos de timestamps', () => {
        it('debería tener timestamps habilitados en las opciones del esquema', () => {
            // Verificar que se configura timestamps: true
            const schemaCall = mongoose.Schema.mock.calls[0];
            const options = schemaCall[1];

            expect(options.timestamps).toBe(true);
        });
    });
});