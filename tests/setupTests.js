// tests/setupTests.js
// Propósito:
//  - Preparar un entorno de pruebas consistente (restaurar console mocks entre tests)
//  - Exponer utilidades pequeñas para mockear modelos Mongoose desde tests individuales
// NOTA importante:
//  - No mockeamos globalmente `../config/db` aquí. Algunos tests (p. ej. `db.test.js`)
//    requieren la implementación real de `connectDB()` y gestionan sus propios mocks.

process.env.NODE_ENV = process.env.NODE_ENV || 'test';

// Fuerza que los servidores de pruebas escuchen en 127.0.0.1 para evitar errores EPERM en entornos restringidos
const http = require('http');
const originalListen = http.Server.prototype.listen;
http.Server.prototype.listen = function (port, hostname, backlog, callback) {
  let cb = callback;
  let host = hostname;
  let p = port;

  if (typeof p === 'function') {
    cb = p;
    p = 0;
  }
  if (typeof host === 'function') {
    cb = host;
    host = undefined;
  }
  if (typeof backlog === 'function') {
    cb = backlog;
  }

  const resolvedPort = typeof p === 'number' ? p : 0;
  const resolvedHost = host || '127.0.0.1';
  return originalListen.call(this, resolvedPort, resolvedHost, backlog, cb);
};

// Antes de cada test, reemplazamos console.log y console.error por spies silenciosos
// para evitar contaminar la salida de la suite. Usamos defensas para no espiar dos
// veces la misma función.
beforeEach(() => {
  if (!console.log || !console.log._isMockFunction) {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  }
  if (!console.error || !console.error._isMockFunction) {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  }
});

afterEach(() => {
  // Restaurar sólo si son mocks creados por Jest
  if (console.log && console.log.mockRestore) {
    try { console.log.mockRestore(); } catch (e) { /* noop */ }
  }
  if (console.error && console.error.mockRestore) {
    try { console.error.mockRestore(); } catch (e) { /* noop */ }
  }
});

// Helper exportable para mockear métodos comunes de Mongoose models en tests que lo
// requieran. Uso:
//   const { mockModel } = require('./setupTests');
//   mockModel(Map, { find: () => Promise.resolve([]) });
module.exports = {
  mockModel: (Model, implementations = {}) => {
    // implementations: { find: fn, findById: fn, findByIdAndUpdate: fn, findByIdAndDelete: fn, save: fn }
    Object.keys(implementations).forEach(key => {
      if (typeof implementations[key] === 'function') {
        // Si Model[key] es una función estática (p. ej. Map.find) la espiamos en el objeto
        try {
          jest.spyOn(Model, key).mockImplementation(implementations[key]);
        } catch (e) {
          // En casos en que el método exista en prototype (ej. save), lo seteamos con un mock
          if (Model.prototype && typeof Model.prototype[key] === 'function') {
            jest.spyOn(Model.prototype, key).mockImplementation(implementations[key]);
          }
        }
      }
    });
  }
};
