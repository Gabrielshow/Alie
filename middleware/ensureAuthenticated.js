// Middleware to protect dashboard route
function ensureAuthenticated(req, res, next) {
  if (req.session.userId) return next();
  res.redirect('/auth/login');
  next();
}

module.exports = ensureAuthenticated;