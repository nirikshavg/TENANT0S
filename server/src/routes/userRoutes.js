
import express from 'express';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizePermission from '../middleware/authorizePermission.js';

import getTenantUserModel from '../models/User.js';
import getTenantRoleModel from '../models/Role.js';

const router = express.Router();

// Resolve tenant and authenticate every request.
router.use(tenantResolver);
router.use(authenticateUser);

// GET /api/tenant/users
// Requires members.view permission.
router.get(
  '/',
  authorizePermission('members.view'),
  async (req, res) => {
    try {
      const User = getTenantUserModel(req.tenantDb);

      const users = await User.find()
        .select('-password')
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        count: users.length,
        users,
      });
    } catch (error) {
      console.error('Fetch users error:', error.message);

      res.status(500).json({
        success: false,
        message: 'Unable to fetch users.',
      });
    }
  }
);

// POST /api/tenant/users
// Requires members.invite permission.
router.post(
  '/',
  authorizePermission('members.invite'),
  async (req, res) => {
    try {
      const { name, email, password, roleId } = req.body;

      if (!name || !email || !password || !roleId) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, password and role are required.',
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Password must contain at least 8 characters.',
        });
      }

      const User = getTenantUserModel(req.tenantDb);
      const Role = getTenantRoleModel(req.tenantDb);

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'A user with this email already exists.',
        });
      }

      const role = await Role.findById(roleId);

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Selected role was not found.',
        });
      }

      const user = await User.create({
        name,
        email: normalizedEmail,
        password,
        roleId: role._id,
      });

      res.status(201).json({
        success: true,
        message: 'Tenant user created successfully.',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          roleId: user.roleId,
          status: user.status,
        },
      });
    } catch (error) {
      console.error('Create user error:', error.message);

      res.status(500).json({
        success: false,
        message: 'Unable to create user.',
      });
    }
  }
);

export default router;
