const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const availabilitySchema = new mongoose.Schema({
  day: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  slot1: { type: Boolean, default: false },
  slot2: { type: Boolean, default: false }
}, { _id: false });

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['admin', 'customer', 'provider'], default: 'customer' },
  profile: {
    fname: String,
    lname: String,
    address: String,
    city: String,
    state: String,
    pin: Number
  },
  providerDetails: {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    city: { type: String },
    qualification: String,
    experience: String,
    approved: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    availability: [availabilitySchema]
  },
  wallet: {
    balance: { type: Number, default: 0 }
  }
}, { timestamps: true });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
