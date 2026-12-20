const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Collect express-validator errors and forward a 400 ApiError if any exist.
 */
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(new ApiError(400, formattedErrors[0].message, formattedErrors));
};

module.exports = validate;
