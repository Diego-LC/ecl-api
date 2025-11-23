const asyncHandler = require('../middleware/asyncHandler');
const MapService = require('../services/MapService');
const { HTTP_STATUS } = require('../config/maps');
exports.createMap = asyncHandler(async (req, res) => {
    const map = await MapService.createMap(req.body, req.file);
    res.status(HTTP_STATUS.CREATED).json(map);
});


exports.getAllMaps = asyncHandler(async (req, res) => {
    const maps = await MapService.getAllMaps();
    res.status(HTTP_STATUS.OK).json(maps);
});


exports.getMapsCount = asyncHandler(async (req, res) => {
    const count = await MapService.getMapsCount();
    res.status(HTTP_STATUS.OK).json({ count });
});


exports.getMapById = asyncHandler(async (req, res) => {
    const map = await MapService.getMapById(req.params.id);
    res.status(HTTP_STATUS.OK).json(map);
});

exports.updateMap = asyncHandler(async (req, res) => {
    const map = await MapService.updateMap(req.params.id, req.body);
    res.status(HTTP_STATUS.OK).json(map);
});

exports.deleteMap = asyncHandler(async (req, res) => {
    const map = await MapService.deleteMap(req.params.id);
    res.status(HTTP_STATUS.OK).json({ message: 'Map deleted successfully' });
});
