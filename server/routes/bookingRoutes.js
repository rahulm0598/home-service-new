const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const auth = require('../middleware/auth');

router.post('/', auth, bookingController.createBooking);
router.get('/', auth, bookingController.getBookings);
router.put('/:id', auth, bookingController.updateBookingStatus);
router.delete('/:id', auth, bookingController.deleteBooking);
router.get('/occupied/:providerId', auth, bookingController.getOccupiedSlots);
router.put('/availability/update', auth, bookingController.updateAvailability);

module.exports = router;
