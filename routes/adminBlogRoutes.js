const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { upload } = require('../config/multerConfig');

// Admin-only CRUD
router.get('/', blogController.getAllBlogs);
router.get('/edit/:id', blogController.renderEditForm);

router.post('/', upload.single('image'), blogController.createBlog);
router.put('/:id', upload.single('image'), blogController.updateBlog);
router.delete('/:id', blogController.deleteBlog);

// Dropzone image upload
router.post('/upload-image', upload.single('image'), async (req, res) => {
  try {
    const uploadResult = await uploadToCloudinary(req.file);
    res.json({ url: uploadResult.secure_url });
  } catch (err) {
    res.status(500).send('Image upload failed');
  }
});

module.exports = router;
