// doctorRoute.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Doctor = require('../models/Doctor');

// Talent Pool Landing Page
router.get('/talentPool', (req, res) => {
  res.render('doctor/talentPool');
});

// Doctor Registration Form
router.get('/register', (req, res) => {
  res.render('doctor/register', { error: null, success: null });
});

// Doctor Registration Logic
router.post('/register', async (req, res) => {
  const { name, email, password, specialization, availableSlots, bio } = req.body;

  if (!name || !email || !password || !specialization) {
    return res.render('doctor/register', {
      error: 'All required fields must be filled.',
      success: null
    });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('doctor/register', {
        error: 'A user with this email already exists.',
        success: null
      });
    }

    // Create User
    const user = new User({ name, email, password, role: 'doctor' });
    await user.save();

    // Create Doctor Profile
    const doctor = new Doctor({
      name,
      user: user._id,
      specialization,
      availableSlots: availableSlots
        ? availableSlots.split(',').map(date => new Date(date.trim()))
        : [],
      bio
    });

    await doctor.save();

    res.render('doctor/register', {
      success: 'Registration successful! Redirecting to dashboard...',
      error: null
    });

    // Optionally: redirect with delay or via client-side
    // res.redirect('/doctor/dashboard');

  } catch (err) {
    console.error(err);
    res.render('doctor/register', {
      error: 'Something went wrong. Please try again later.',
      success: null
    });
  }
});

module.exports = router;
