require('dotenv').config();
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log('MongoDB connected for seeding');
    await Doctor.deleteMany();
    await Doctor.insertMany([
        {
            name: 'Dr. Jane Doe',
            specialization: 'Cardiology',
            bio: 'Experienced heart specialist.',
            availableSlots: [new Date()]
        },
        {
            name: 'Dr. John Smith',
            specialization: 'Neurology',
            bio: 'Expert in brain and nervous system.',
            availableSlots: [new Date()]
        }
    ]);
    console.log('Doctors seeded');
    process.exit();
});
