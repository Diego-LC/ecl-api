const Map = require('../models/Map');
const { ERROR_MESSAGES, HTTP_STATUS } = require('../config/maps');
const logger = require('../utils/logger');

/**
 * Servicio para operaciones de mapas
 */
class MapService {
    /**
     * Crea un nuevo mapa
     * @param {Object} mapData - Datos del mapa
     * @param {string} mapData.name - Nombre del mapa
     * @param {string} mapData.description - Descripción del mapa
     * @param {string} mapData.coordinates - Coordenadas en formato JSON string
     * @param {Array} mapData.resources - Recursos del mapa
     * @param {Object} file - Archivo de imagen (opcional)
     * @returns {Promise<Object>} Mapa creado
     */
    static async createMap(mapData, file = null) {
        try {
            const coordinates = this.parseCoordinates(mapData.coordinates);
            const resources = this.normalizeResources(mapData.resources);

            const map = new Map({
                name: mapData.name,
                description: mapData.description,
                coordinates,
                resources,
                image: file ? file.filename : null
            });

            const saved = await map.save();
            logger.info({ mapId: saved._id, name: saved.name }, 'Map created');
            return saved;
        } catch (error) {
            throw new Error(error.message || ERROR_MESSAGES.INTERNAL_ERROR);
        }
    }

    /**
     * Obtiene todos los mapas
     * @returns {Promise<Array>} Lista de mapas
     */
    static async getAllMaps() {
        try {
            return await Map.find();
        } catch (error) {
            throw new Error(error.message || ERROR_MESSAGES.INTERNAL_ERROR);
        }
    }
    /**
     * Obtiene la cantidad total de mapas (puntos)
     * @returns {Promise<number>} Cantidad de mapas
     */
    static async getMapsCount() {
        try {
            return await Map.countDocuments();
        } catch (error) {
            throw new Error(error.message || ERROR_MESSAGES.INTERNAL_ERROR);
        }
    }

    /**
     * Obtiene un mapa por ID
     * @param {string} id - ID del mapa
     * @returns {Promise<Object>} Mapa encontrado
     */
    static async getMapById(id) {
        try {
            const map = await Map.findById(id);
            if (!map) {
                const error = new Error(ERROR_MESSAGES.MAP_NOT_FOUND);
                error.statusCode = 404;
                throw error;
            }
            return map;
        } catch (error) {
            if (error.message === ERROR_MESSAGES.MAP_NOT_FOUND) {
                error.statusCode = 404;
                throw error;
            }
            if (error.name === 'CastError') {
                const castError = new Error('Invalid ID format');
                castError.statusCode = 400;
                throw castError;
            }
            const internalError = new Error(error.message || ERROR_MESSAGES.INTERNAL_ERROR);
            internalError.statusCode = 500;
            throw internalError;
        }
    }

    /**
     * Actualiza un mapa
     * @param {string} id - ID del mapa
     * @param {Object} updateData - Datos a actualizar
     * @returns {Promise<Object>} Mapa actualizado
     */
    static async updateMap(id, updateData) {
        try {
            const dataToUpdate = { ...updateData };

            // Normaliza coordenadas si vienen como string JSON
            if (typeof dataToUpdate.coordinates === 'string') {
                dataToUpdate.coordinates = this.parseCoordinates(dataToUpdate.coordinates);
            }

            // Normaliza recursos si vienen como string o si se envían vacíos
            if (dataToUpdate.resources !== undefined) {
                dataToUpdate.resources = this.normalizeResources(dataToUpdate.resources);
            }

            const map = await Map.findByIdAndUpdate(id, dataToUpdate, { new: true });
            if (!map) {
                logger.warn({ mapId: id }, 'Map update attempted but not found');
                const error = new Error(ERROR_MESSAGES.MAP_NOT_FOUND);
                error.statusCode = 404;
                throw error;
            }
            logger.info({ mapId: map._id }, 'Map updated');
            return map;
        } catch (error) {
            if (error.message === ERROR_MESSAGES.MAP_NOT_FOUND) {
                error.statusCode = 404;
                throw error;
            }
            const internalError = new Error(error.message || ERROR_MESSAGES.INTERNAL_ERROR);
            internalError.statusCode = 500;
            throw internalError;
        }
    }

    /**
     * Elimina un mapa
     * @param {string} id - ID del mapa
     * @returns {Promise<Object>} Mapa eliminado
     */
    static async deleteMap(id) {
        try {
            const map = await Map.findByIdAndDelete(id);
            if (!map) {
                logger.warn({ mapId: id }, 'Map delete attempted but not found');
                const error = new Error(ERROR_MESSAGES.MAP_NOT_FOUND);
                error.statusCode = 404;
                throw error;
            }
            logger.info({ mapId: map._id }, 'Map deleted');
            return map;
        } catch (error) {
            if (error.message === ERROR_MESSAGES.MAP_NOT_FOUND) {
                error.statusCode = 404;
                throw error;
            }
            const internalError = new Error(error.message || ERROR_MESSAGES.INTERNAL_ERROR);
            internalError.statusCode = 500;
            throw internalError;
        }
    }

    /**
     * Parsea coordenadas desde string JSON
     * @param {string} coordinatesString - Coordenadas en formato JSON string
     * @returns {Object} Coordenadas parseadas
     */
    static parseCoordinates(coordinatesString) {
        try {
            return JSON.parse(coordinatesString);
        } catch (error) {
            throw new Error(ERROR_MESSAGES.INVALID_COORDINATES);
        }
    }

    /**
     * Normaliza recursos a un array de strings
     * @param {string|string[]} resources
     * @returns {string[]}
     */
    static normalizeResources(resources) {
        if (resources === undefined || resources === null) return [];
        const items = Array.isArray(resources) ? resources : String(resources).split(',');
        return items
            .map(item => item.trim())
            .filter(Boolean);
    }
}

module.exports = MapService;
