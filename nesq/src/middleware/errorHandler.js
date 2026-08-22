/**
 * Centralized Error Handling Middleware for Express
 */
function errorHandler(err, req, res, next) {
  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);

  // MySQL Specific Error Handling
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      error: 'Duplicate Entry',
      message: 'A record with the specified unique field already exists.',
      details: err.sqlMessage
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      error: 'Foreign Key Violation',
      message: 'Referenced parent record does not exist.',
      details: err.sqlMessage
    });
  }

  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({
      success: false,
      error: 'Referential Integrity Constraint',
      message: 'Cannot delete or modify this record because it is referenced by other HRMS records.',
      details: err.sqlMessage
    });
  }

  if (err.code === 'ER_BAD_FIELD_ERROR') {
    return res.status(400).json({
      success: false,
      error: 'Invalid Column',
      message: 'Database query referenced an invalid column.',
      details: err.sqlMessage
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected server error occurred.'
  });
}

module.exports = errorHandler;
