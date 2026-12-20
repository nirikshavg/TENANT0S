
import jwt from 'jsonwebtoken';
import getTenantUserModel from '../models/User.js';

const authenticateUser = async (req, res, next) => {
  console.log('AUTHENTICATION MIDDLEWARE EXECUTED');

  try {
    // Read the Authorization header.
    const authHeader = req.headers.authorization;

    // Check whether the token exists.
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is required.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify JWT token.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Verify tenant ownership.
    if (decoded.tenantSlug !== req.tenant.slug) {
      return res.status(403).json({
        success: false,
        message: 'Token does not belong to this tenant.',
      });
    }

    // Find user in the tenant database.
    const User = getTenantUserModel(req.tenantDb);

    const user = await User.findById(decoded.userId);

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive.',
      });
    }

    req.user = user;

    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication token has expired.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    console.error('Authentication error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Authentication failed.',
    });
  }
};

export default authenticateUser;
