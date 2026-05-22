const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  logoUrl: {
    type: String,
    default: '',
  },
  platformName: {
    type: String,
    default: 'Shashtra',
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
