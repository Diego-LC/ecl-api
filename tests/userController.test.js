const userController = require('../controllers/userController');
const User = require('../models/User');
const ResponseBuilder = require('../utils/ResponseBuilder');

// Mock del modelo User
jest.mock('../models/User');

describe('User Controller', () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        // Configurar mocks para req y res
        mockReq = {
            body: {},
            params: {}
        };

        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        // Limpiar todos los mocks antes de cada test
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('getAllUsers', () => {
        it('debería obtener todos los usuarios exitosamente', async () => {
            // Arrange
            const users = [
                {
                    _id: '1',
                    name: 'Juan Pérez',
                    email: 'juan@example.com',
                    role: 'voluntario'
                },
                {
                    _id: '2',
                    name: 'María García',
                    email: 'maria@example.com',
                    role: 'creador'
                }
            ];

            User.find = jest.fn().mockResolvedValue(users);

            // Act
            await userController.getAllUsers(mockReq, mockRes);

            // Assert
            expect(User.find).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: true,
                message: 'Usuarios obtenidos exitosamente',
                data: users,
                statusCode: 200
            }));
        });

        it('debería manejar errores al obtener usuarios', async () => {
            // Arrange
            const errorMessage = 'Error al consultar base de datos';
            User.find = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await userController.getAllUsers(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: expect.stringContaining(errorMessage),
                statusCode: 500
            }));
        });
    });

    describe('getUserById', () => {
        it('debería obtener un usuario por ID exitosamente', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const user = {
                _id: userId,
                name: 'Juan Pérez',
                email: 'juan@example.com',
                role: 'voluntario'
            };

            mockReq.params.id = userId;
            User.findById = jest.fn().mockResolvedValue(user);

            // Act
            await userController.getUserById(mockReq, mockRes);

            // Assert
            expect(User.findById).toHaveBeenCalledWith(userId);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: true,
                message: 'Usuario encontrado',
                data: user,
                statusCode: 200
            }));
        });

        it('debería retornar 404 cuando el usuario no existe', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            mockReq.params.id = userId;
            User.findById = jest.fn().mockResolvedValue(null);

            // Act
            await userController.getUserById(mockReq, mockRes);

            // Assert
            expect(User.findById).toHaveBeenCalledWith(userId);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: 'Usuario no encontrado',
                statusCode: 404
            }));
        });

        it('debería manejar errores al obtener usuario por ID', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const errorMessage = 'Error de consulta';
            mockReq.params.id = userId;
            User.findById = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await userController.getUserById(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: expect.stringContaining(errorMessage),
                statusCode: 500
            }));
        });
    });

    describe('updateUser', () => {
        it('debería actualizar un usuario exitosamente', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const updateData = {
                name: 'Juan Pérez Actualizado',
                email: 'juan.nuevo@example.com'
            };
            const updatedUser = {
                _id: userId,
                name: 'Juan Pérez Actualizado',
                email: 'juan.nuevo@example.com',
                role: 'voluntario'
            };

            mockReq.params.id = userId;
            mockReq.body = updateData;
            User.findByIdAndUpdate = jest.fn().mockResolvedValue(updatedUser);

            // Act
            await userController.updateUser(mockReq, mockRes);

            // Assert
            expect(User.findByIdAndUpdate).toHaveBeenCalledWith(userId, updateData, { new: true });
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: true,
                message: 'Usuario actualizado exitosamente',
                data: updatedUser,
                statusCode: 200
            }));
        });

        it('debería retornar 404 cuando el usuario a actualizar no existe', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const updateData = { name: 'Usuario Inexistente' };
            mockReq.params.id = userId;
            mockReq.body = updateData;
            User.findByIdAndUpdate = jest.fn().mockResolvedValue(null);

            // Act
            await userController.updateUser(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: 'Usuario no encontrado',
                statusCode: 404
            }));
        });

        it('debería manejar errores al actualizar usuario', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const updateData = { name: 'Usuario Error' };
            const errorMessage = 'Error al actualizar';
            mockReq.params.id = userId;
            mockReq.body = updateData;
            User.findByIdAndUpdate = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await userController.updateUser(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: expect.stringContaining(errorMessage),
                statusCode: 500
            }));
        });
    });

    describe('deleteUser', () => {
        it('debería eliminar un usuario exitosamente', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const deletedUser = {
                _id: userId,
                name: 'Usuario a Eliminar',
                email: 'usuario@eliminar.com',
                role: 'voluntario'
            };

            mockReq.params.id = userId;
            User.findByIdAndDelete = jest.fn().mockResolvedValue(deletedUser);

            // Act
            await userController.deleteUser(mockReq, mockRes);

            // Assert
            expect(User.findByIdAndDelete).toHaveBeenCalledWith(userId);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: true,
                message: 'Usuario eliminado exitosamente',
                data: null,
                statusCode: 200
            }));
        });

        it('debería retornar 404 cuando el usuario a eliminar no existe', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            mockReq.params.id = userId;
            User.findByIdAndDelete = jest.fn().mockResolvedValue(null);

            // Act
            await userController.deleteUser(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: 'Usuario no encontrado',
                statusCode: 404
            }));
        });

        it('debería manejar errores al eliminar usuario', async () => {
            // Arrange
            const userId = '507f1f77bcf86cd799439011';
            const errorMessage = 'Error al eliminar';
            mockReq.params.id = userId;
            User.findByIdAndDelete = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await userController.deleteUser(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                success: false,
                message: expect.stringContaining(errorMessage),
                statusCode: 500
            }));
        });
    });
});