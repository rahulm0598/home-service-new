const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

router.get('/pending-providers', auth, admin, adminController.getPendingProviders);
router.patch('/approve/:id', auth, admin, adminController.approveProvider);
router.get('/stats', auth, admin, adminController.getStats);

module.exports = router;
