const success = (res, data, message = 'Success', statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const created = (res, data, message = 'Created') =>
  success(res, data, message, 201);

const error = (res, message = 'Internal server error', statusCode = 500, details = null) =>
  res.status(statusCode).json({
    success: false,
    message,
    ...(details && { details }),
  });

const notFound = (res, message = 'Resource not found') => error(res, message, 404);
const badRequest = (res, message = 'Bad request', details = null) => error(res, message, 400, details);

module.exports = { success, created, error, notFound, badRequest };
