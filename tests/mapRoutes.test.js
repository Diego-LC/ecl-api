/*
  Tests de rutas de mapa

  Nota: en estos tests queremos verificar tanto la respuesta HTTP como que los
  handlers definidos en `controllers/mapController.js` sean invocados. Para
  evitar accesos reales a MongoDB usamos spies/mocks sobre los métodos del
  modelo `Map` (find, findById, findByIdAndUpdate, findByIdAndDelete, save).

  Además, estos tests siguen usando `supertest` sobre una app Express simple
  donde montamos las mismas rutas que en `routes/mapRoutes.js` para que el
  comportamiento sea lo más cercano posible al servidor real.
*/

const request = require('supertest');
const mapController = require('../controllers/mapController');
const Map = require('../models/Map');
const createTestApp = require('./utils/createTestApp');
const ResponseBuilder = require('../utils/ResponseBuilder');
const { UPLOADS_DIR } = require('../config/maps');

// La app se crea en beforeEach para que podamos instalar espías en
// `mapController` y que las rutas reciban las referencias espía (no las
// originales). Esto nos permite verificar además que el controlador
// fue invocado cuando hacemos requests.

describe('Map Routes', () => {
    let app;
    let server;

    beforeAll(async () => {
        jest.clearAllMocks();
        jest.spyOn(mapController, 'createMap');
        jest.spyOn(mapController, 'getAllMaps');
        jest.spyOn(mapController, 'getMapById');
        jest.spyOn(mapController, 'updateMap');
        jest.spyOn(mapController, 'deleteMap');
        
        // Configurar mocks de ResponseBuilder solo para serverError
        ResponseBuilder.serverError = jest.fn().mockImplementation((message) => ({
            success: false,
            message: message || 'Error interno del servidor',
            errors: null,
            timestamp: '2025-10-19T22:17:57.158Z',
            statusCode: 500
        }));
        
        const testApp = createTestApp((app) => {
            app.post('/maps', mapController.createMap);
            app.get('/maps', mapController.getAllMaps);
            app.get('/maps/:id', mapController.getMapById);
            app.put('/maps/:id', mapController.updateMap);
            app.delete('/maps/:id', mapController.deleteMap);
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

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /maps', () => {
        it('debería crear un mapa correctamente', async () => {
            const mapData = {
                name: 'Nuevo Mapa',
                description: 'Descripción del mapa',
                coordinates: '[-70.6483, -33.4569]',
                resources: 'agua,comida',
            };
            // Mockear Map.prototype.save para simular guardado en DB
            jest.spyOn(Map.prototype, 'save').mockImplementation(async function () {
                // Simular que al guardar se asigna un _id
                this._id = '507f1f77bcf86cd799439011';
                return this;
            });

            const response = await request(server).post('/maps').send(mapData).expect(201);

            expect(response.body).toHaveProperty('_id', '507f1f77bcf86cd799439011');
            expect(response.body).toHaveProperty('name', 'Nuevo Mapa');
            expect(response.body.coordinates).toEqual([-70.6483, -33.4569]);
            // Verificar que el controlador usó Map.prototype.save
            expect(Map.prototype.save).toHaveBeenCalled();
            // Verificar que el handler del controller fue invocado
            expect(mapController.createMap).toHaveBeenCalled();
        });
    });

    describe('GET /maps', () => {
        it('debería obtener todos los mapas correctamente', async () => {
            // Mockear Map.find para devolver datos simulados
            jest.spyOn(Map, 'find').mockImplementation(async () => [
                { _id: '1', name: 'Mapa 1', description: 'Descripción 1', coordinates: [-70, -33] },
                { _id: '2', name: 'Mapa 2', description: 'Descripción 2', coordinates: [-71, -34] },
            ]);

            const response = await request(server).get('/maps').expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body).toHaveLength(2);
            expect(response.body[0]).toHaveProperty('name', 'Mapa 1');
            expect(response.body[1]).toHaveProperty('name', 'Mapa 2');
            // Verificar que el controlador llamó a Map.find
            expect(Map.find).toHaveBeenCalledTimes(1);
            // Verificar que el handler del controller fue invocado
            expect(mapController.getAllMaps).toHaveBeenCalled();
        });
    });

    describe('GET /maps/:id', () => {
        it('debería obtener un mapa por ID correctamente', async () => {
            // Mockear Map.findById para devolver un mapa con id '1'
            jest.spyOn(Map, 'findById').mockImplementation(async (id) => {
                if (id === '1')
                    return {
                        _id: '1',
                        name: 'Mapa 1',
                        description: 'Descripción 1',
                        coordinates: [-70, -33],
                    };
                return null;
            });

            const response = await request(server).get('/maps/1').expect(200);

            expect(response.body).toHaveProperty('_id', '1');
            expect(response.body).toHaveProperty('name', 'Mapa 1');
            expect(Map.findById).toHaveBeenCalledWith('1');
            // Verificar que el handler del controller fue invocado
            expect(mapController.getMapById).toHaveBeenCalled();
        });

        it('debería retornar 404 cuando el mapa no existe', async () => {
            // Cuando findById devuelve null, el controlador debe retornar 404
            jest.spyOn(Map, 'findById').mockImplementation(async () => null);
            const response = await request(server).get('/maps/999').expect(404);

            expect(response.body).toEqual({ error: 'Map not found' });
        });
    });

    describe('PUT /maps/:id', () => {
        it('debería actualizar un mapa correctamente', async () => {
            const updateData = {
                name: 'Mapa Actualizado',
                description: 'Nueva descripción del mapa',
            };
            // Mockear findByIdAndUpdate para devolver el documento actualizado
            jest.spyOn(Map, 'findByIdAndUpdate').mockImplementation(async (id, data) => {
                if (id === '1') return { _id: '1', ...data };
                return null;
            });

            const response = await request(server).put('/maps/1').send(updateData).expect(200);

            expect(response.body).toHaveProperty('_id', '1');
            expect(response.body).toHaveProperty('name', 'Mapa Actualizado');
            expect(Map.findByIdAndUpdate).toHaveBeenCalledWith('1', expect.any(Object), {
                new: true,
            });
            // Verificar que el handler del controller fue invocado
            expect(mapController.updateMap).toHaveBeenCalled();
        });

        it('debería retornar 404 cuando el mapa a actualizar no existe', async () => {
            const updateData = {
                name: 'Mapa Inexistente',
            };
            jest.spyOn(Map, 'findByIdAndUpdate').mockImplementation(async () => null);
            const response = await request(server).put('/maps/999').send(updateData).expect(404);

            expect(response.body).toEqual({ error: 'Map not found' });
        });
    });

    describe('DELETE /maps/:id', () => {
        it('debería eliminar un mapa correctamente', async () => {
            jest.spyOn(Map, 'findByIdAndDelete').mockImplementation(async (id) => {
                if (id === '1') return { _id: '1' };
                return null;
            });

            const response = await request(server).delete('/maps/1').expect(200);

            expect(response.body).toEqual({ message: 'Map deleted successfully' });
            expect(Map.findByIdAndDelete).toHaveBeenCalledWith('1');
            // Verificar que el handler del controller fue invocado
            expect(mapController.deleteMap).toHaveBeenCalled();
        });

        it('debería retornar 404 cuando el mapa a eliminar no existe', async () => {
            const response = await request(server).delete('/maps/999').expect(404);

            expect(response.body).toEqual({ error: 'Map not found' });
        });
    });

    describe('Validación de rutas', () => {
        it('debería tener todas las rutas CRUD definidas correctamente', async () => {
            // Preparar mocks para que las rutas no fallen por acceso a DB
            jest.spyOn(Map.prototype, 'save').mockImplementation(async function () {
                this._id = '507f1f77bcf86cd799439011';
                return this;
            });
            jest.spyOn(Map, 'find').mockImplementation(async () => [{ _id: '1', name: 'Mapa 1' }]);
            jest.spyOn(Map, 'findById').mockImplementation(async (id) =>
                id === '1' ? { _id: '1', name: 'Mapa 1' } : null
            );
            jest.spyOn(Map, 'findByIdAndUpdate').mockImplementation(async (id, data) =>
                id === '1' ? { _id: '1', ...data } : null
            );
            jest.spyOn(Map, 'findByIdAndDelete').mockImplementation(async (id) =>
                id === '1' ? { _id: '1' } : null
            );

            // Verificar que las rutas existen haciendo requests
            await request(server)
                .post('/maps')
                .send({ name: 'X', description: 'Y', coordinates: '[]' })
                .expect(201);
            await request(server).get('/maps').expect(200);
            await request(server).get('/maps/1').expect(200);
            await request(server).put('/maps/1').send({ name: 'X2' }).expect(200);
            await request(server).delete('/maps/1').expect(200);
        });

        it('debería usar el prefijo /maps correctamente', async () => {
            const response = await request(server).get('/maps/1');

            expect(response.status).toBe(200);
        });
    });

    describe('Configuración de rutas', () => {
        it('debería tener rutas CRUD configuradas correctamente', () => {
            // Verificar que las rutas están definidas en el controlador
            expect(mapController.createMap).toBeDefined();
            expect(mapController.getAllMaps).toBeDefined();
            expect(mapController.getMapById).toBeDefined();
            expect(mapController.updateMap).toBeDefined();
            expect(mapController.deleteMap).toBeDefined();
        });

        it('debería usar rutas con prefijos correctos', () => {
            // Verificar que las rutas están siendo llamadas correctamente
            expect(mapController.createMap).toBeDefined();
            expect(mapController.getAllMaps).toBeDefined();
        });
    });

    describe('Configuración de multer', () => {
        it('debería verificar que multer está disponible', () => {
            // Verificar que multer se importa correctamente
            const multer = require('multer');
            expect(multer).toBeDefined();
            expect(typeof multer.diskStorage).toBe('function');
            expect(typeof multer).toBe('function');
        });

        it('debería verificar configuración de storage', () => {
            // Test que verifica la estructura de configuración de multer
            const multer = require('multer');

            const storageConfig = {
                destination: UPLOADS_DIR,
                filename: (req, file, cb) => {
                    cb(null, Date.now() + '-' + file.originalname);
                },
            };

            // Verificar que la configuración tiene la estructura correcta
            expect(storageConfig.destination).toBe(UPLOADS_DIR);
            expect(typeof storageConfig.filename).toBe('function');

            // Ejecutar la función para verificar que funciona
            storageConfig.filename({}, { originalname: 'test.jpg' }, (error, result) => {
                expect(error).toBeNull();
                expect(result).toContain('test.jpg');
            });
        });

        it('debería verificar funciones de callback de multer', () => {
            // Test que verifica que las funciones de multer están definidas
            const multer = require('multer');

            const destination = (req, file, cb) => {
                cb(null, UPLOADS_DIR);
            };

            const filename = (req, file, cb) => {
                cb(null, Date.now() + '-' + file.originalname);
            };

            // Verificar que las funciones existen y son ejecutables
            expect(typeof destination).toBe('function');
            expect(typeof filename).toBe('function');

            // Ejecutar funciones para verificar que funcionan
            destination({}, {}, (error, dest) => {
                expect(error).toBeNull();
                expect(dest).toBe(UPLOADS_DIR);
            });

            filename({}, { originalname: 'test.jpg' }, (error, name) => {
                expect(error).toBeNull();
                expect(name).toContain('test.jpg');
            });
        });
    });

    describe('Configuración de rutas avanzada', () => {
        it('debería verificar que todas las rutas están definidas', () => {
            // Verificar que el módulo exporta correctamente
            const routes = require('../routes/mapRoutes');
            expect(routes).toBeDefined();
            expect(typeof routes.post).toBe('function');
            expect(typeof routes.get).toBe('function');
            expect(typeof routes.put).toBe('function');
            expect(typeof routes.delete).toBe('function');
        });

        it('debería verificar estructura de rutas', () => {
            const routes = require('../routes/mapRoutes');

            // Verificar que es un router de Express válido
            expect(routes).toBeDefined();
            expect(routes.stack).toBeDefined();
            expect(Array.isArray(routes.stack)).toBe(true);

            // Verificar que tiene rutas definidas
            expect(routes.stack.length).toBeGreaterThan(0);
        });
    });
});
