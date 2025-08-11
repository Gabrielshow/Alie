const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    MONGO_URI="mongodb+srv://Gabriel:purpelino@alie.a8xsb86.mongodb.net/?retryWrites=true&w=majority&appName=alie"
  try {
    await mongoose.connect(MONGO_URI);

    const existingUser = await User.findOne({ email: 'admin@example.com' });
    if (existingUser) {
      console.log('Admin user already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash('adminpassword', 10);
    const adminUser = new User({
      name: 'Gabriel',
      email: 'shadowMonarch@gmail.com',
      password: hashedPassword,
      role: 'admin',
    });

    await adminUser.save();
    console.log('Admin user seeded successfully');
    mongoose.connection.close();
  } catch (err) {
    console.error('Error seeding admin user:', err);
  }
};

seedAdmin();
