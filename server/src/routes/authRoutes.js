
import express from 'express';
import jwt from 'jsonwebtoken';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import getTenantUserModel from '../models/User.js';
import getTenantRoleModel from '../models/Role.js';

const router = express.Router();

const COOKIE_NAME = 'tenantos_token';
const SESSION_DURATION = 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
  maxAge: SESSION_DURATION,
};

// Resolve the tenant before handling authentication.
router.use(tenantResolver);

// FIRST ADMIN REGISTRATION
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must contain at least 8 characters.',
      });
    }

    const User = getTenantUserModel(req.tenantDb);
    const existingUsers = await User.countDocuments();

    if (existingUsers > 0) {
      return res.status(403).json({
        success: false,
        message: 'Registration is closed. Contact your tenant administrator.',
      });
    }

    const Role = getTenantRoleModel(req.tenantDb);
    const adminRole = await Role.findOne({ name: 'admin' });

    if (!adminRole) {
      return res.status(500).json({
        success: false,
        message: 'Default admin role not found.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      roleId: adminRole._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Tenant administrator registered successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
        tenant: req.tenant.slug,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered.',
      });
    }

    console.error('Registration error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to register user.',
    });
  }
});

// USER LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Authentication configuration is missing.',
      });
    }

    const User = getTenantUserModel(req.tenantDb);

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        tenantSlug: req.tenant.slug,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.cookie(COOKIE_NAME, token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        roleId: user.roleId,
        tenant: req.tenant.slug,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to login.',
    });
  }
});

// USER LOGOUT
router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logout successful.',
  });
});

// GET CURRENT AUTHENTICATED USER
router.get('/me', authenticateUser, async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      roleId: req.user.roleId,
      tenant: req.tenant.slug,
    },
  });
});

export default router;
