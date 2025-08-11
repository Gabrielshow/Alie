const User = require('../models/User');

exports.isAdmin = async (req, res, next) => {
  const user = await User.findById(req.session.userId);
  if (user && user.role === 'admin') {
    return next();
  }
  res.status(403).send('Forbidden');
};

exports.isDoctor = async (req, res, next) => {
  const user = await User.findById(req.session.userId);
  if (user && user.role === 'doctor') {
    return next();
  }
  res.status(403).send('Forbidden');
};
