const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  rate: { type: Number, required: true },
  category: { type: String, required: true },
  image: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
