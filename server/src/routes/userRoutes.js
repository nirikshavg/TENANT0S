import express from 'express';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizePermission from '../middleware/authorizePermission.js';

import getTenantUserModel from '../models/User.js';
import getTenantRoleModel from '../models/Role.js';

const router = express.Router();

router.use(tenantResolver);
router.use(authenticateUser);

// GET /api/tenant/users
router.get(
  '/',
  authorizePermission('members.view'),
  async (req, res) => {
    try {
      const User = getTenantUserModel(req.tenantDb);

      const users = await User.find()
        .select('-password')
        .sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        count: users.length,
        users,
      });
    } catch (error) {
      console.error('Fetch users error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to fetch users.',
      });
    }
  }
);

// POST /api/tenant/users
router.post(
  '/',
  authorizePermission('members.invite'),
  async (req, res) => {
    try {
      const { name, email, password, roleId } = req.body;

      if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() ||
        !email.trim() ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message: 'Valid name, email and password are required.',
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Password must contain at least 8 characters.',
        });
      }

      if (!roleId) {
        return res.status(400).json({
          success: false,
          message: 'Role is required.',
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

      // Only tenant admins can assign the admin role.
      if (
        role.name.toLowerCase() === 'admin' &&
        req.userRole?.name.toLowerCase() !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Only tenant admins can assign the admin role.',
        });
      }

      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        roleId: role._id,
      });

      return res.status(201).json({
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
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'A user with this email already exists.',
        });
      }

      console.error('Create user error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to create user.',
      });
    }
  }
);


// PUT /api/tenant/users/:id
// Update user details and role.

router.put(
  '/:id',
  authorizePermission('members.update'),
  async (req, res) => {
    try {
      const { name, email, roleId } = req.body;

      const User = getTenantUserModel(req.tenantDb);
      const Role = getTenantRoleModel(req.tenantDb);

      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      if (
        roleId &&
        user._id.toString() === req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: 'You cannot change your own role.',
        });
      }

      if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
          return res.status(400).json({
            success: false,
            message: 'A valid name is required.',
          });
        }

        user.name = name.trim();
      }

      if (email !== undefined) {
        if (typeof email !== 'string' || !email.trim()) {
          return res.status(400).json({
            success: false,
            message: 'A valid email is required.',
          });
        }

        user.email = email.trim().toLowerCase();
      }

      if (roleId) {
        const newRole = await Role.findById(roleId);

        if (!newRole) {
          return res.status(404).json({
            success: false,
            message: 'Selected role was not found.',
          });
        }

        const currentRole = await Role.findById(user.roleId);

        if (
          currentRole?.name.toLowerCase() === 'admin' &&
          newRole._id.toString() !== currentRole._id.toString() &&
          user.status === 'active'
        ) {
          const activeAdminCount = await User.countDocuments({
            roleId: currentRole._id,
            status: 'active',
          });

          if (activeAdminCount <= 1) {
            return res.status(400).json({
              success: false,
              message: 'The last active admin cannot lose the admin role.',
            });
          }
        }

        if (
          newRole.name.toLowerCase() === 'admin' &&
          req.userRole?.name.toLowerCase() !== 'admin'
        ) {
          return res.status(403).json({
            success: false,
            message: 'Only tenant admins can assign the admin role.',
          });
        }

        if (
          currentRole?.name.toLowerCase() === 'admin' &&
          req.userRole?.name.toLowerCase() !== 'admin'
        ) {
          return res.status(403).json({
            success: false,
            message: 'Only tenant admins can change admin accounts.',
          });
        }

        user.roleId = newRole._id;
      }

      await user.save();

      return res.status(200).json({
        success: true,
        message: 'User updated successfully.',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          roleId: user.roleId,
          status: user.status,
        },
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'Email already belongs to another user.',
        });
      }

      console.error('Update user error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to update user.',
      });
    }
  }
);



// PATCH /api/tenant/users/:id/status
// Activate or deactivate a tenant user.
router.patch(
  '/:id/status',
  authorizePermission('members.update'),
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!['active', 'inactive'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be active or inactive.',
        });
      }

      const User = getTenantUserModel(req.tenantDb);
      const Role = getTenantRoleModel(req.tenantDb);

      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      // Prevent self-deactivation.
      if (
        status === 'inactive' &&
        user._id.toString() === req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: 'You cannot deactivate your own account.',
        });
      }

      const targetRole = await Role.findById(user.roleId);

      // Only tenant admins can manage other admin accounts.
      if (
        targetRole?.name.toLowerCase() === 'admin' &&
        req.userRole?.name.toLowerCase() !== 'admin'
      ) {
        return res.status(403).json({
          success: false,
          message: 'Only tenant admins can change an admin account status.',
        });
      }

      // Protect the last active admin.
      if (
        status === 'inactive' &&
        targetRole?.name.toLowerCase() === 'admin'
      ) {
        const activeAdminCount = await User.countDocuments({
          roleId: targetRole._id,
          status: 'active',
        });

        if (activeAdminCount <= 1) {
          return res.status(400).json({
            success: false,
            message: 'The last active admin cannot be deactivated.',
          });
        }
      }

      user.status = status;
      await user.save();

      return res.status(200).json({
        success: true,
        message: `User ${status === 'active' ? 'activated' : 'deactivated'} successfully.`,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          status: user.status,
        },
      });
    } catch (error) {
      console.error('Update user status error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to update user status.',
      });
    }
  }
);


export default router;