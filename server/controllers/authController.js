const User = require('../models/User');
const jwt = require('jsonwebtoken');

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

exports.register = async (req, res) => {
  try {
    const { username, email, password, phone, role, serviceId, city } = req.body;
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) return res.status(400).json({ error: 'User with that email or username already exists' });

    const userData = { username, email, password, phone, role };

    if (role === 'provider' && serviceId) {
      userData.providerDetails = {
        service: serviceId,
        city: city || '',
        approved: false,
        rating: 0,
        ratingCount: 0,
        availability: DAYS.map(day => ({ day, slot1: false, slot2: false }))
      };
    }

    const user = new User(userData);
    await user.save();
    
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ $or: [{ email }, { username: email }] });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email/username or password' });
    }
    
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, username: user.username, email: user.email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('providerDetails.service');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ id: user._id, username: user.username, email: user.email, role: user.role, providerDetails: user.providerDetails, profile: user.profile });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
