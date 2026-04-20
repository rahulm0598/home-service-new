const User = require('../models/User');

exports.getPendingProviders = async (req, res) => {
  try {
    const providers = await User.find({ 
      role: 'provider', 
      'providerDetails.approved': false 
    }).populate('providerDetails.service');
    res.json(providers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.approveProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(
      id, 
      { 'providerDetails.approved': true }, 
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'Provider not found' });
    res.json({ message: 'Provider approved successfully', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    console.log('Admin Stats Request Received');
    const totalUsers = await User.countDocuments();
    const pendingApprovals = await User.countDocuments({ role: 'provider', 'providerDetails.approved': false });
    const approvedProviders = await User.countDocuments({ role: 'provider', 'providerDetails.approved': true });
    console.log(`Stats Results - Total: ${totalUsers}, Pending: ${pendingApprovals}, Approved: ${approvedProviders}`);
    res.json({ totalUsers, pendingApprovals, approvedProviders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
