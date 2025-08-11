const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Booking = require('../models/Booking');
const User = require('../models/User');
const ensureAuthenticated = require('../middleware/ensureAuthenticated')

router.get('/dashboard', ensureAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId);
    const doctors = await Doctor.find();
    if (!user) {
      req.session.destroy(() => res.redirect('/auth/login'));
      return;
    }

    res.render('user/dashboard', { user, doctors });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});


router.get('/book', async (req, res) => {
    const doctors = await Doctor.find();
    res.render('user/book', { title: 'Book Appointment', doctors });
});

router.post('/book', async (req, res) => {
    const { doctorId, appointmentDate, reason } = req.body;
    await Booking.create({
        user: req.session.userId,
        doctor: doctorId,
        appointmentDate: new Date(appointmentDate),
        reason
    });
    res.redirect('/user/dashboard');
});

router.get('/medical-history', (req, res) => {
    res.render('user/medical-history', { title: 'Medical History' });
});

router.post('/medical-history', async (req, res) => {
    await User.findByIdAndUpdate(req.session.userId, { medicalHistory: req.body.history });
    res.redirect('/user/dashboard');
});

module.exports = router;
