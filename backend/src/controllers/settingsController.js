const Settings = require('../models/Settings');
const fs = require('fs');
const path = require('path');

// @desc Get platform settings
// @route GET /api/settings
const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update platform settings (logo)
// @route PUT /api/settings/logo
const updateLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided' });
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    // Delete old logo if it exists and is local
    if (settings.logoUrl && settings.logoUrl.startsWith('/uploads/')) {
      const oldPath = path.join(__dirname, '../../', settings.logoUrl);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Generate local URL
    const logoUrl = `/uploads/${req.file.filename}`;
    settings.logoUrl = logoUrl;
    await settings.save();

    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getSettings, updateLogo };
