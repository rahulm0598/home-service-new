const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const auth = require('../middleware/auth');

router.get('/', serviceController.getServices);
router.get('/:id', serviceController.getServiceById);
router.get('/:serviceId/providers', serviceController.getProvidersByService);
router.post('/', auth, serviceController.createService);

module.exports = router;
