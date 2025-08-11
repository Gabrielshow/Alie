const Blog = require('../models/Blog');
const cloudinary = require('../config/cloudinary');
const { uploadToCloudinary } = require('../config/multerConfig');
const paginate = require('express-paginate');
// const multer = require('multer');
// const { Storage } = require('multer-storage-cloudinary');

// const storage = new Storage({
//   cloudinary: cloudinary,
//   params: {
//     folder: 'hospitalconnect/blogs',
//     allowedFormats: ['jpg', 'png', 'jpeg'],
//   },
// });

// const upload = multer({ storage });


exports.getAllBlogs = async (req, res) => {
  const { page = 1, limit = 10, search = '' } = req.query;

  const options = {
    page,
    limit,
    customLabels: {
      docs: 'blogs',
      totalDocs: 'totalBlogs',
      limit: 'perPage',
      page: 'currentPage',
      totalPages: 'totalPages',
    },
    sort: { createdAt: -1 },
    populate: 'createdBy',
  };

  const filter = search ? { title: { $regex: search, $options: 'i' } } : {};

  try {
    const result = await Blog.paginate(filter, options);
    const isAdminView = req.originalUrl.startsWith('/admin');

    res.render(isAdminView ? 'admin/blogs/index' : 'blogs/index', {
      blogs: result.blogs,
      pageCount: result.totalPages,
      itemCount: result.totalBlogs,
      pages: paginate.getArrayPages(req)(3, result.totalPages, page),
      search,
    });
  } catch (err) {
    console.error('Error fetching blogs:', err);
    res.status(500).send('Error fetching blogs');
  }
};

exports.getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('createdBy', 'name');
    res.render('blogs/show', { blog });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.createBlog = async (req, res) => {
  try {
    let imageUrl = '';
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file);
      imageUrl = uploadResult.secure_url;
    }

    const newBlog = new Blog({
      title: req.body.title,
      content: req.body.content,
      imageUrl,
      createdBy: req.session.userId,
    });

    await newBlog.save();

    // ✅ Redirect to admin dashboard
    req.flash('success', 'Blog created successfully!');
    res.redirect('/admin/dashboard');
  } catch (err) {
    res.status(500).send('Server Error');
  }
};


exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).send('Blog not found');

    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file);
      blog.imageUrl = uploadResult.secure_url;
    }

    blog.title = req.body.title;
    blog.content = req.body.content;
    await blog.save();

    res.redirect(`/blogs/${blog._id}`);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.renderEditForm = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).send('Blog not found');
    res.render('admin/blogs/edit', { blog });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};


exports.deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).send('Blog not found');

    await blog.remove();
    res.redirect('/blogs');
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
