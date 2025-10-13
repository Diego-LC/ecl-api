const mapController = require('../controllers/mapController');

// Mock del modelo Map usando jest.mock estándar
jest.mock('../models/Map', () => {
    const mockSave = jest.fn();
    const MockMap = jest.fn().mockImplementation((data) => {
        return {
            ...data,
            _id: '507f1f77bcf86cd799439011',
            save: mockSave.mockResolvedValue({
                ...data,
                _id: '507f1f77bcf86cd799439011'
            })
        };
    });

    MockMap.find = jest.fn();
    MockMap.findById = jest.fn();
    MockMap.findByIdAndUpdate = jest.fn();
    MockMap.findByIdAndDelete = jest.fn();

    return MockMap;
});

// Mock de multer
jest.mock('multer');

const Map = require('../models/Map');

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

            // Act
            await mapController.createMap(mockReq, mockRes);

            // Assert
            expect(Map).toHaveBeenCalledWith({
                name: 'Mapa de Emergencia',
                description: 'Mapa para situaciones de emergencia',
                coordinates: [-70.6483, -33.4569],
                resources: ['agua', 'comida'],
                image: null
            });
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                _id: '507f1f77bcf86cd799439011',
                name: 'Mapa de Emergencia',
                description: 'Mapa para situaciones de emergencia',
                coordinates: [-70.6483, -33.4569],
                resources: ['agua', 'comida'],
                image: null
            }));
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

            // Act
            await mapController.createMap(mockReq, mockRes);

            // Assert
            expect(Map).toHaveBeenCalledWith({
                name: 'Mapa con Imagen',
                description: 'Mapa que incluye imagen',
                coordinates: [-70.6483, -33.4569],
                resources: ['agua'],
                image: 'imagen123.jpg'
            });
            expect(mockRes.status).toHaveBeenCalledWith(201);
            expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({
                _id: '507f1f77bcf86cd799439011',
                name: 'Mapa con Imagen',
                description: 'Mapa que incluye imagen',
                coordinates: [-70.6483, -33.4569],
                resources: ['agua'],
                image: 'imagen123.jpg'
            }));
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
            Map.mockImplementation(() => ({
                save: jest.fn().mockRejectedValue(new Error(errorMessage))
            }));

            // Act
            await mapController.createMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
        });
    });

    describe('getAllMaps', () => {
        it('debería obtener todos los mapas exitosamente', async () => {
            // Arrange
            const maps = [
                { _id: '1', name: 'Mapa 1', description: 'Descripción 1', coordinates: [-70, -33] },
                { _id: '2', name: 'Mapa 2', description: 'Descripción 2', coordinates: [-71, -34] }
            ];

            Map.find = jest.fn().mockResolvedValue(maps);

            // Act
            await mapController.getAllMaps(mockReq, mockRes);

            // Assert
            expect(Map.find).toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(maps);
        });

        it('debería manejar errores al obtener mapas', async () => {
            // Arrange
            const errorMessage = 'Error al consultar base de datos';
            Map.find = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.getAllMaps(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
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
            Map.findById = jest.fn().mockResolvedValue(map);

            // Act
            await mapController.getMapById(mockReq, mockRes);

            // Assert
            expect(Map.findById).toHaveBeenCalledWith(mapId);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(map);
        });

        it('debería retornar 404 cuando el mapa no existe', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            mockReq.params.id = mapId;
            Map.findById = jest.fn().mockResolvedValue(null);

            // Act
            await mapController.getMapById(mockReq, mockRes);

            // Assert
            expect(Map.findById).toHaveBeenCalledWith(mapId);
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Map not found' });
        });

        it('debería manejar errores al obtener mapa por ID', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const errorMessage = 'Error de consulta';
            mockReq.params.id = mapId;
            Map.findById = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.getMapById(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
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
            Map.findByIdAndUpdate = jest.fn().mockResolvedValue(updatedMap);

            // Act
            await mapController.updateMap(mockReq, mockRes);

            // Assert
            expect(Map.findByIdAndUpdate).toHaveBeenCalledWith(mapId, updateData, { new: true });
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith(updatedMap);
        });

        it('debería retornar 404 cuando el mapa a actualizar no existe', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const updateData = { name: 'Mapa Inexistente' };
            mockReq.params.id = mapId;
            mockReq.body = updateData;
            Map.findByIdAndUpdate = jest.fn().mockResolvedValue(null);

            // Act
            await mapController.updateMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Map not found' });
        });

        it('debería manejar errores al actualizar mapa', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const updateData = { name: 'Mapa Error' };
            const errorMessage = 'Error al actualizar';
            mockReq.params.id = mapId;
            mockReq.body = updateData;
            Map.findByIdAndUpdate = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.updateMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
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
            Map.findByIdAndDelete = jest.fn().mockResolvedValue(deletedMap);

            // Act
            await mapController.deleteMap(mockReq, mockRes);

            // Assert
            expect(Map.findByIdAndDelete).toHaveBeenCalledWith(mapId);
            expect(mockRes.status).toHaveBeenCalledWith(200);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Map deleted successfully' });
        });

        it('debería retornar 404 cuando el mapa a eliminar no existe', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            mockReq.params.id = mapId;
            Map.findByIdAndDelete = jest.fn().mockResolvedValue(null);

            // Act
            await mapController.deleteMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(404);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Map not found' });
        });

        it('debería manejar errores al eliminar mapa', async () => {
            // Arrange
            const mapId = '507f1f77bcf86cd799439011';
            const errorMessage = 'Error al eliminar';
            mockReq.params.id = mapId;
            Map.findByIdAndDelete = jest.fn().mockRejectedValue(new Error(errorMessage));

            // Act
            await mapController.deleteMap(mockReq, mockRes);

            // Assert
            expect(mockRes.status).toHaveBeenCalledWith(500);
            expect(mockRes.json).toHaveBeenCalledWith({ error: errorMessage });
        });
    });
});