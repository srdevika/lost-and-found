const express = require('express');
const router = express.Router();
const itemController = require('../controllers/item.controller');
const authMiddleware = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

// Lost Items
router.post('/lost', authMiddleware, upload.single('image'), itemController.createLostItem);
router.get('/lost', itemController.getLostItems);

// Found Items
router.post('/found', authMiddleware, upload.single('image'), itemController.createFoundItem);
router.get('/found', itemController.getFoundItems);

// Get Single Item
router.get('/:type/:id', itemController.getItemById);

module.exports = router;
