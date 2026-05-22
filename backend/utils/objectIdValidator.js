const mongoose = require('mongoose');
const AppError = require('./AppError');

/**
 * Validates that a value is a valid MongoDB ObjectId.
 * Throws an AppError (400) if invalid — prevents CastErrors downstream.
 */
const validateObjectId = (id, fieldName = 'ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${fieldName}: "${id}" is not a valid ObjectId.`, 400);
  }
};

module.exports = validateObjectId;
