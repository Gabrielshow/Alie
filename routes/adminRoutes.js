const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Blog = require('../models/Blog');

const getDashboardStats = async () => {
  const blogCount = await Blog.countDocuments();
  const userCount = await User.countDocuments();
  const doctorCount = await Doctor.countDocuments();
  return { blogCount, userCount, doctorCount };
};


router.get('/dashboard', async (req, res) => {
  try {
    const stats = await getDashboardStats();
    const users = await User.find();
    const doctors = await Doctor.find();

    res.render('admin/index', {
      title: 'Admin Dashboard',
      users,
      doctors,
      ...stats
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching dashboard data');
  }
});


router.post('/add-doctor', async (req, res) => {
    const { name, specialization, bio, availableSlots } = req.body;
    const slots = availableSlots.split(',').map(s => new Date(s.trim()));
    await Doctor.create({ name, specialization, bio, availableSlots: slots });
    res.redirect('/admin');
});


module.exports = router;
