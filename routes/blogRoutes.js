const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');

router.get('/', blogController.getAllBlogs); // Guests view
router.get('/:id', blogController.getBlogById); // View specific blog

module.exports = router;
