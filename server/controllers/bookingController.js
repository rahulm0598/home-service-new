const Booking = require('../models/Booking');
const User = require('../models/User');

exports.createBooking = async (req, res) => {
  try {
    const { service, provider, date, slotLabel, description, paymentMethod } = req.body;
    
    // Concurrency Check: Check if slot is already occupied
    const existing = await Booking.findOne({
      provider,
      date,
      slotLabel,
      status: { $in: ['pending', 'accepted', 'completed'] }
    });
    if (existing) {
      return res.status(400).json({ error: 'This slot was just booked by another user. Please choose a different slot.' });
    }

    const booking = new Booking({
      customer: req.user.id,
      service,
      provider,
      date,
      slotLabel,
      description,
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: paymentMethod === 'online' ? 'paid' : 'pending'
    });
    await booking.save();
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getBookings = async (req, res) => {
  try {
    const query = req.user.role === 'provider' ? { provider: req.user.id } : { customer: req.user.id };
    const bookings = await Booking.find(query)
      .populate('service')
      .populate('customer', 'username email phone profile')
      .populate('provider', 'username email phone providerDetails')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, rejectionDetails } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, rejectionDetails },
      { new: true }
    ).populate('service').populate('customer', 'username email phone');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateAvailability = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'provider') return res.status(403).json({ error: 'Not a provider' });
    user.providerDetails.availability = req.body.availability;
    await user.save();
    res.json({ message: 'Availability updated', availability: user.providerDetails.availability });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.customer.toString() !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
    if (!['completed', 'rejected'].includes(booking.status)) return res.status(400).json({ error: 'Can only delete completed or rejected bookings' });
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getOccupiedSlots = async (req, res) => {
  try {
    const { providerId } = req.params;
    // Get all bookings for this provider that are not rejected
    const bookings = await Booking.find({ 
      provider: providerId, 
      status: { $in: ['pending', 'accepted', 'completed'] } 
    }).select('date slotLabel');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
