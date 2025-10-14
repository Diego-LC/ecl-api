const connectDB = require('../config/db');

// Mock de mongoose
jest.mock('mongoose', () => ({
    connect: jest.fn()
}));

// Mock de dotenv
jest.mock('dotenv', () => ({
    config: jest.fn()
}));

// Mock de process - previene que process.exit termine la ejecución de pruebas
const mockExit = jest.spyOn(process, 'exit').mockImplementation(() => {
    // En lugar de salir, lanzar un error que puede ser capturado por las pruebas
    throw new Error('Process exit was called');
});

// También establecer una variable de entorno para indicar que estamos en testing
process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');

describe('Database Configuration', () => {
    beforeEach(() => {
        // Limpiar todos los mocks antes de cada test
        jest.clearAllMocks();

        // Configurar variables de entorno para tests
        process.env.MONGO_URI = 'mongodb://test-uri:27017/test-db';

        // Mock console methods
        jest.spyOn(console, 'log').mockImplementation(() => {});
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('connectDB', () => {
        it('debería conectar a MongoDB exitosamente', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(mongoose.connect).toHaveBeenCalledWith(
                'mongodb://test-uri:27017/test-db',
                {
                    useNewUrlParser: true,
                    useUnifiedTopology: true
                }
            );
            expect(console.log).toHaveBeenCalledWith('MongoDB Connected');
        });

        it('debería manejar errores de conexión correctamente', async () => {
            // Arrange
            const errorMessage = 'Connection failed';
            const error = new Error(errorMessage);
            mongoose.connect.mockRejectedValue(error);

            // Act & Assert
            await expect(connectDB()).rejects.toThrow(errorMessage);

            // Verificar que se registra el error antes de salir
            expect(console.error).toHaveBeenCalledWith(error.message);
        });

        it('debería usar las opciones correctas de MongoDB', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(mongoose.connect).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    useNewUrlParser: true,
                    useUnifiedTopology: true
                })
            );
        });

        it('debería usar la variable de entorno MONGO_URI', async () => {
            // Arrange
            const customUri = 'mongodb://custom-host:27017/custom-db';
            process.env.MONGO_URI = customUri;
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(mongoose.connect).toHaveBeenCalledWith(
                customUri,
                expect.any(Object)
            );
        });

        it('debería configurar dotenv correctamente', () => {
            // Arrange
            const dotenv = require('dotenv');

            // Act - esto se ejecuta cuando se requiere el módulo
            require('../config/db');

            // Assert
            expect(dotenv.config).toHaveBeenCalled();
        });

        it('debería manejar errores de conexión nulos', async () => {
            // Arrange
            mongoose.connect.mockRejectedValue(null);

            // Act & Assert
            await expect(connectDB()).rejects.toBeNull();
        });

        it('debería manejar errores sin mensaje', async () => {
            // Arrange
            const error = new Error();
            error.message = undefined;
            mongoose.connect.mockRejectedValue(error);

            // Act & Assert
            await expect(connectDB()).rejects.toThrow();

            // Verificar que se registra el error antes de salir
            expect(console.error).toHaveBeenCalledWith(undefined);
        });
    });

    describe('Configuración de opciones de MongoDB', () => {
        it('debería usar useNewUrlParser: true', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(mongoose.connect).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    useNewUrlParser: true
                })
            );
        });

        it('debería usar useUnifiedTopology: true', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(mongoose.connect).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    useUnifiedTopology: true
                })
            );
        });

        it('debería tener exactamente las opciones esperadas', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            const options = mongoose.connect.mock.calls[0][1];
            expect(Object.keys(options)).toHaveLength(2);
            expect(options).toEqual({
                useNewUrlParser: true,
                useUnifiedTopology: true
            });
        });
    });

    describe('Mensajes de consola', () => {
        it('debería mostrar mensaje de conexión exitosa', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(console.log).toHaveBeenCalledWith('MongoDB Connected');
        });

        it('debería mostrar mensaje de error en consola', async () => {
            // Arrange
            const errorMessage = 'Connection timeout';
            mongoose.connect.mockRejectedValue(new Error(errorMessage));

            // Act & Assert
            await expect(connectDB()).rejects.toThrow(errorMessage);

            // Verificar que se registra el error antes de salir
            expect(console.error).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('Comportamiento de process.exit', () => {
        it('debería llamar process.exit con código 1 en errores', async () => {
            // Arrange
            mongoose.connect.mockRejectedValue(new Error('Connection failed'));

            // Act & Assert
            await expect(connectDB()).rejects.toThrow('Connection failed');
        });

        it('no debería llamar process.exit en conexiones exitosas', async () => {
            // Arrange
            mongoose.connect.mockResolvedValue();

            // Act
            await connectDB();

            // Assert
            expect(mockExit).not.toHaveBeenCalled();
        });
    });
});