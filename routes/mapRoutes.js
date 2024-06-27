const express = require('express');
const { createMap, getAllMaps, getMapById, updateMap, deleteMap } = require('../controllers/mapController');
const router = express.Router();

router.post('/', createMap);
router.get('/', getAllMaps);
router.get('/:id', getMapById);
router.put('/:id', updateMap);
router.delete('/:id', deleteMap);

module.exports = router;
