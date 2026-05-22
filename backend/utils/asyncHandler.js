/**
 * Wraps async route handlers to avoid try/catch boilerplate.
 * Automatically passes errors to Express error middleware.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
