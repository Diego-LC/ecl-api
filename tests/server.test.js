// Evitar que la app intente conectar a la base de datos real durante los tests
jest.mock('../config/db', () => jest.fn());
jest.mock('../utils/logger', () => ({
    info: jest.fn(),
    error: jest.fn(),
}));

const logger = require('../utils/logger');

describe('Server Configuration', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('debería llamar a app.listen con puerto por defecto y loguear', () => {
        const fakeServer = { close: jest.fn() };
        const fakeApp = {
            listen: jest.fn((port, cb) => {
                if (cb) cb();
                return fakeServer;
            })
        };

        // Mockear ../app para que devuelva fakeApp
        jest.doMock('../app', () => fakeApp);

        // Cargar server aislado para que use la versión mockeada
        jest.isolateModules(() => {
            delete require.cache[require.resolve('../server')];
            require('../server');
        });

        expect(fakeApp.listen).toHaveBeenCalled();
        // comprobar que el primer argumento (puerto) es 3000 o '3000'
        const calledPortDefault = fakeApp.listen.mock.calls[0][0];
        expect([3000, '3000']).toContain(calledPortDefault);
        expect(logger.info).toHaveBeenCalledWith({ port: calledPortDefault }, 'Server running');
    });

    it('debería usar el puerto de process.env cuando esté definido', () => {
        process.env.PORT = '4000';
        const fakeServer = { close: jest.fn() };
        const fakeApp = {
            listen: jest.fn((port, cb) => {
                if (cb) cb();
                return fakeServer;
            })
        };

        jest.doMock('../app', () => fakeApp);

        jest.isolateModules(() => {
            delete require.cache[require.resolve('../server')];
            require('../server');
        });

        expect(fakeApp.listen).toHaveBeenCalled();
        const calledPortEnv = fakeApp.listen.mock.calls[0][0];
        expect(['4000', 4000]).toContain(calledPortEnv);
        expect(logger.info).toHaveBeenCalledWith({ port: calledPortEnv }, 'Server running');

        delete process.env.PORT;
    });
});
