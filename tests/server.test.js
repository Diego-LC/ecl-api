const http = require('http');

// Evitar que la app intente conectar a la base de datos real durante los tests
jest.mock('../config/db', () => jest.fn());

describe('Server Configuration', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // spy console.log
        jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        if (console.log && console.log.mockRestore) {
            try { console.log.mockRestore(); } catch (e) { /* noop */ }
        }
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
        expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Server running on port'));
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
        expect(console.log).toHaveBeenCalledWith(`Server running on port 4000`);

        delete process.env.PORT;
    });
});