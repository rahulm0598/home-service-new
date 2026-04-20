const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/homeservice');
    console.log('Connected to MongoDB');

    const adminExists = await User.findOne({ email: 'admin@homeservice.com' });
    if (adminExists) {
      console.log('Admin already exists');
      return mongoose.disconnect();
    }

    const admin = new User({
      username: 'admin',
      email: 'admin@homeservice.com',
      password: 'adminpassword123',
      role: 'admin'
    });

    await admin.save();
    console.log('Admin account created successfully!');
    console.log('Email: admin@homeservice.com');
    console.log('Password: adminpassword123');

    mongoose.disconnect();
  } catch (error) {
    console.error('Error seeding admin:', error);
  }
};

seedAdmin();
