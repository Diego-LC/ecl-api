const request = require('supertest');
const createTestApp = require('./utils/createTestApp');


// Mock del controlador ANTES de requerir las rutas
jest.doMock('../controllers/userController', () => ({
    getAllUsers: jest.fn((req, res) => {
        res.status(200).json([
            { _id: '1', name: 'Juan Pérez', email: 'juan@example.com', role: 'voluntario' },
            { _id: '2', name: 'María García', email: 'maria@example.com', role: 'creador' }
        ]);
    }),
    getUsersCount: jest.fn((req, res) => {
        res.status(200).json({ count: 2 });
    }),
    getUserById: jest.fn((req, res) => {
        const userId = req.params.id;
        if (userId === '1') {
            res.status(200).json({ _id: '1', name: 'Juan Pérez', email: 'juan@example.com', role: 'voluntario' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    }),
    updateUser: jest.fn((req, res) => {
        const userId = req.params.id;
        if (userId === '1') {
            res.status(200).json({
                _id: '1',
                name: req.body.name || 'Juan Pérez',
                email: req.body.email || 'juan@example.com',
                role: 'voluntario'
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    }),
    deleteUser: jest.fn((req, res) => {
        const userId = req.params.id;
        if (userId === '1') {
            res.status(200).json({ message: 'User deleted successfully' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    })
}));

const userRoutes = require('../routes/userRoutes');
const userController = require('../controllers/userController');

describe('User Routes', () => {
    let app;
    let server;

    beforeAll(async () => {
        const testApp = createTestApp((app) => {
            app.use('/users', userRoutes);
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

    describe('GET /users', () => {
        it('debería obtener todos los usuarios correctamente', async () => {
            const response = await request(server)
                .get('/users')
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body).toHaveLength(2);
            expect(response.body[0]).toHaveProperty('name', 'Juan Pérez');
            expect(response.body[1]).toHaveProperty('name', 'María García');
            expect(userController.getAllUsers).toHaveBeenCalledTimes(1);
        });
    });

    describe('GET /users/:id', () => {
        it('debería obtener un usuario por ID correctamente', async () => {
            const response = await request(server)
                .get('/users/1')
                .expect(200);

            expect(response.body).toHaveProperty('_id', '1');
            expect(response.body).toHaveProperty('name', 'Juan Pérez');
            expect(userController.getUserById).toHaveBeenCalledTimes(1);
        });

        it('debería retornar 404 cuando el usuario no existe', async () => {
            const response = await request(server)
                .get('/users/999')
                .expect(404);

            expect(response.body).toEqual({ message: 'User not found' });
        });
    });

    describe('PUT /users/:id', () => {
        it('debería actualizar un usuario correctamente', async () => {
            const updateData = {
                name: 'Juan Pérez Actualizado',
                email: 'juan.nuevo@example.com'
            };

            const response = await request(server)
                .put('/users/1')
                .send(updateData)
                .expect(200);

            expect(response.body).toHaveProperty('_id', '1');
            expect(response.body).toHaveProperty('name', 'Juan Pérez Actualizado');
            expect(userController.updateUser).toHaveBeenCalledTimes(1);
        });

        it('debería retornar 404 cuando el usuario a actualizar no existe', async () => {
            const updateData = {
                name: 'Usuario Inexistente'
            };

            const response = await request(server)
                .put('/users/999')
                .send(updateData)
                .expect(404);

            expect(response.body).toEqual({ message: 'User not found' });
        });
    });

    describe('DELETE /users/:id', () => {
        it('debería eliminar un usuario correctamente', async () => {
            const response = await request(server)
                .delete('/users/1')
                .expect(200);

            expect(response.body).toEqual({ message: 'User deleted successfully' });
            expect(userController.deleteUser).toHaveBeenCalledTimes(1);
        });

        it('debería retornar 404 cuando el usuario a eliminar no existe', async () => {
            const response = await request(server)
                .delete('/users/999')
                .expect(404);

            expect(response.body).toEqual({ message: 'User not found' });
        });
    });

    describe('Validación de rutas', () => {
        it('debería tener todas las rutas CRUD definidas correctamente', async () => {
            // Verificar que las rutas existen haciendo requests
            await request(server).get('/users').expect(200);
            await request(server).get('/users/1').expect(200);
            await request(server).put('/users/1').expect(200);
            await request(server).delete('/users/1').expect(200);
        });

        it('debería usar el prefijo /users correctamente', async () => {
            const response = await request(server)
                .get('/users/1');

            expect(response.status).toBe(200);
        });
    });
});
