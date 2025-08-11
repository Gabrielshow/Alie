const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).render('auth/register', {
        title: 'Register',
        error: 'Email is already in use'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name,
      email,
      password: hashedPassword
    });

    await newUser.save();

    req.session.userId = newUser._id;
    req.session.role = newUser.role;

    return res.redirect('/user/dashboard');

  } catch (err) {
    console.error('Registration Error:', err);
    return res.status(500).render('auth/register', {
      title: 'Register',
      error: 'Something went wrong. Please try again later.'
    });
  }
};


exports.login = async (req, res) => {
  const { email, password } = req.body;
  console.log('Login attempt:', { email, password });

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).render('auth/login', {
        title: 'Login',
        error: 'Invalid credentials',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).render('auth/login', {
        title: 'Login',
        error: 'Invalid credentials',
      });
    }

    req.session.userId = user._id;
    req.session.role = user.role;

    // Redirect based on user role
    if (user.role === 'user') {
      return res.redirect('/user/dashboard');
    } else if (user.role === 'doctor') {
      return res.redirect('/doctor/dashboard');
    } else if (user.role === 'admin') {
      return res.redirect('/admin/dashboard');
    } else {
      // fallback (optional)
      return res.redirect('/');
    }

  } catch (err) {
    console.error(err);
    res.status(500).render('auth/login', {
      title: 'Login',
      error: 'An error occurred. Please try again later.',
    });
  }
};


exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
};
