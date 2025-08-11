// === Lightweight MongoDB injection sanitizer ===
function sanitizeObject(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;

  const cleanObj = Array.isArray(obj) ? [] : {};
  for (let key in obj) {
    if (Object.hasOwnProperty.call(obj, key)) {
      const cleanKey = key.replace(/^\$|\./g, ''); // remove leading $ or any .
      cleanObj[cleanKey] = typeof obj[key] === 'object'
        ? sanitizeObject(obj[key])
        : obj[key];
    }
  }
  return cleanObj;
}

function mongoSanitizeLite(req, res, next) {
  if (req.body) req.body = sanitizeObject(req.body);
  if (req.params) req.params = sanitizeObject(req.params);

  // Don't reassign req.query (Express 5 makes it read-only), just sanitize its values
  for (let key in req.query) {
    if (typeof req.query[key] === 'object') {
      req.query[key] = sanitizeObject(req.query[key]);
    } else if (typeof req.query[key] === 'string') {
      req.query[key] = req.query[key].replace(/^\$|\./g, '');
    }
  }

  next();
}

module.exports = mongoSanitizeLite;