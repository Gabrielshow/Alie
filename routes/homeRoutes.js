// routes/homeRoutes.js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('home', { title: res.__('welcome') });
});

module.exports = router;
