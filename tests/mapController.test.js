// Mock del servicio MapService
jest.mock('../services/MapService', () => ({
    createMap: jest.fn(),
    getAllMaps: jest.fn(),
    getMapById: jest.fn(),
    updateMap: jest.fn(),
    deleteMap: jest.fn()
}));

// Mock del modelo Map
jest.mock('../models/Map', () => ({
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn()
}));

// Mock de multer
jest.mock('multer');

const MapService = require('../services/MapService');
const Map = require('../models/Map');
const ResponseBuilder = require('../utils/ResponseBuilder');
const mapController = require('../controllers/mapController');

describe('Map Controller', () => {
    let mockReq;
    let mockRes;

    beforeEach(() => {
        // Configurar mocks para req y res
        mockReq = {
            body: {},
            params: {},
            file: null
        };

        mockRes = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        // Configurar mocks de ResponseBuilder
        ResponseBuilder.serverError = jest.fn().mockImplementation((message) => ({
            success: false,
            message: message || 'Error interno del servidor',
            errors: null,
            timestamp: '2025-10-19T22:17:57.158Z',
            statusCode: 500
        }));
        ResponseBuilder.mapNotFound = jest.fn().mockReturnValue({
            success: false,
            message: 'Map not found',
            errors: null,
            timestamp: '2025-10-19T22:17:57.158Z',
            statusCode: 404
        });

        // Limpiar todos los mocks antes de cada test
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe('createMap', () => {
        it('debería crear un mapa exitosamente', async () => {
            // Arrange
            const mapData = {
                name: 'Mapa de Emergencia',
                description: 'Mapa para situaciones de emergencia',
                coordinates: '[-70.6483, -33.4569]',
                resources: ['agua', 'comida']
            };

            const savedMap = {
                _id: '507f1f77bcf86cd799439011',
                name: 'Mapa de Emergencia',
                description: 'Mapa para situaciones de emergencia',
                coordinates: [-70.6483, -33.4569],
                resources: ['agua', 'comida'],
                image: null
            };

            mockReq.body = mapData;
            MapService.createMap.mockResolvedValue(savedMap);

            // Act
            await mapController.createMap(mockReq, mockRes);

            // Assert
            expect(MapService.createMap).toHaveBeenCalledWith(mapData, null);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(savedMap);
        });

        it('debería crear un mapa con imagen exitosamente', async () => {
            // Arrange
            const mapData = {
                name: 'Mapa con Imagen',
                description: 'Mapa que incluye imagen',
                coordinates: '[-70.6483, -33.4569]',
                resources: ['agua']
            };

            const savedMap = {
                _id: '507f1f77bcf86cd799439012',
                name: 'Mapa con Imagen',
                description: 'Mapa que incluye imagen',
                coordinates: [-70.6483, -33.4569],
                resources: ['agua'],
                image: 'imagen123.jpg'
            };

            mockReq.body = mapData;
            mockReq.file = { filename: 'imagen123.jpg' };
            MapService.createMap.mockResolvedValue(savedMap);

            // Act
            await mapController.createMap(mockReq, mockRes);

            // Assert
            expect(MapService.createMap).toHaveBeenCalledWith(mapData, mockReq.file);
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(savedMap);
        });

        it('debería manejar errores al crear mapa', async () => {
            // Arrange
            const mapData = {
                name: 'Mapa Error',
                description: 'Este mapa causará error',
                coordinates: '[-70.6483, -33.4569]',
                resources: []
            };

            const errorMessage = 'Error de base de datos';
            mockReq.body = mapData;
            MapService.createMap.mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.createMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('getAllMaps', () => {
        it('debería obtener todos los mapas exitosamente', async () => {
            // Arrange
            const maps = [
                { _id: '1', name: 'Mapa 1', description: 'Descripción 1', coordinates: [-70, -33] },
                { _id: '2', name: 'Mapa 2', description: 'Descripción 2', coordinates: [-71, -34] }
            ];

            MapService.getAllMaps.mockResolvedValue(maps);

            // Act
            await mapController.getAllMaps(mockReq, mockRes);

            // Assert
            expect(MapService.getAllMaps).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(maps);
        });

        it('debería manejar errores al obtener mapas', async () => {
            // Arrange
            const errorMessage = 'Error al consultar base de datos';
            MapService.getAllMaps.mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.getAllMaps(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('getMapById', () => {
        it('debería obtener un mapa por ID exitosamente', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const map = {
                _id: mapId,
                name: 'Mapa Específico',
                description: 'Mapa encontrado por ID',
                coordinates: [-70.6483, -33.4569]
            };

            mockReq.params.id = mapId;
            MapService.getMapById.mockResolvedValue(map);

            // Act
            await mapController.getMapById(mockReq, mockRes);

            // Assert
            expect(MapService.getMapById).toHaveBeenCalledWith(mapId);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(map);
        });

        it('debería retornar 404 cuando el mapa no existe', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const error = new Error('Map not found');
            error.statusCode = 404;
            mockReq.params.id = mapId;
            MapService.getMapById.mockRejectedValue(error);

            // Act
            await mapController.getMapById(mockReq, mockRes);

            // Assert
            expect(MapService.getMapById).toHaveBeenCalledWith(mapId);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError('Map not found'));
        });

        it('debería manejar errores al obtener mapa por ID', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const errorMessage = 'Error de consulta';
            mockReq.params.id = mapId;
            MapService.getMapById.mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.getMapById(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('updateMap', () => {
        it('debería actualizar un mapa exitosamente', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const updateData = {
                name: 'Mapa Actualizado',
                description: 'Nueva descripción'
            };
            const updatedMap = {
                _id: mapId,
                ...updateData,
                coordinates: [-70.6483, -33.4569]
            };

            mockReq.params.id = mapId;
            mockReq.body = updateData;
            MapService.updateMap.mockResolvedValue(updatedMap);

            // Act
            await mapController.updateMap(mockReq, mockRes);

            // Assert
            expect(MapService.updateMap).toHaveBeenCalledWith(mapId, updateData);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(updatedMap);
        });

        it('debería retornar 404 cuando el mapa a actualizar no existe', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const updateData = { name: 'Mapa Inexistente' };
            const error = new Error('Map not found');
            error.statusCode = 404;
            mockReq.params.id = mapId;
            mockReq.body = updateData;
            MapService.updateMap.mockRejectedValue(error);

            // Act
            await mapController.updateMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError('Map not found'));
        });

        it('debería manejar errores al actualizar mapa', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const updateData = { name: 'Mapa Error' };
            const errorMessage = 'Error al actualizar';
            mockReq.params.id = mapId;
            mockReq.body = updateData;
            MapService.updateMap.mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.updateMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });

    describe('deleteMap', () => {
        it('debería eliminar un mapa exitosamente', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const deletedMap = {
                _id: mapId,
                name: 'Mapa a Eliminar',
                description: 'Este mapa será eliminado'
            };

            mockReq.params.id = mapId;
            MapService.deleteMap.mockResolvedValue(deletedMap);

            // Act
            await mapController.deleteMap(mockReq, mockRes);

            // Assert
            expect(MapService.deleteMap).toHaveBeenCalledWith(mapId);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Map deleted successfully' });
        });

        it('debería retornar 404 cuando el mapa a eliminar no existe', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const error = new Error('Map not found');
            error.statusCode = 404;
            mockReq.params.id = mapId;
            MapService.deleteMap.mockRejectedValue(error);

            // Act
            await mapController.deleteMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError('Map not found'));
        });

        it('debería manejar errores al eliminar mapa', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const errorMessage = 'Error al eliminar';
            mockReq.params.id = mapId;
            MapService.deleteMap.mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.deleteMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith(ResponseBuilder.serverError(errorMessage));
            expect(ResponseBuilder.serverError).toHaveBeenCalledWith(errorMessage);
        });
    });
});
