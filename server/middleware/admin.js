module.exports = (req, res, next) => {
  console.log('--- ADMIN CHECK ---');
  console.log('User from token:', req.user);
  if (req.user && req.user.role === 'admin') {
    console.log('Admin access granted');
    next();
  } else {
    console.log('Admin access denied for role:', req.user?.role);
    res.status(403).json({ error: 'Access denied. Admin only.' });
  }
};
