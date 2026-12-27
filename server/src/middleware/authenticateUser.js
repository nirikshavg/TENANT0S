
import jwt from 'jsonwebtoken';
import getTenantUserModel from '../models/User.js';

const authenticateUser = async (req, res, next) => {
  try {
    // Read the JWT from the HttpOnly cookie.
    const token = req.cookies?.tenantos_token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication session is required.',
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Authentication configuration is missing.',
      });
    }

    // Verify JWT.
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
        message: 'Authentication session has expired.',
      });
    }

    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'NotBeforeError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication session.',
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
