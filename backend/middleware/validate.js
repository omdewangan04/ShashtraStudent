const AppError = require('../utils/AppError');

/**
 * Validates required body fields.
 * Usage: validate(['email', 'password'])
 */
const validate = (requiredFields = []) => {
  return (req, res, next) => {
    const missing = requiredFields.filter(
      (field) =>
        req.body[field] === undefined ||
        req.body[field] === null ||
        req.body[field] === ''
    );
    if (missing.length > 0) {
      return next(
        new AppError(`Missing required fields: ${missing.join(', ')}`, 400)
      );
    }
    next();
  };
};

module.exports = validate;
