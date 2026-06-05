const { verifyToken } = require('../utils/jwt');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error = new Error('Access denied. No token provided.');
      error.statusCode = 401;
      return next(error);
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      const error = new Error('Access denied. Token is malformed.');
      error.statusCode = 401;
      return next(error);
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    next();

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      err.message = 'Session expired. Please log in again.';
      err.statusCode = 401;
    } else if (err.name === 'JsonWebTokenError') {
      err.message = 'Invalid token. Please log in again.';
      err.statusCode = 401;
    } else {
      err.statusCode = 401;
    }
    next(err);
  }
};

module.exports = authMiddleware;