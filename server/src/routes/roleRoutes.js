import express from 'express';

import getTenantRoleModel from '../models/Role.js';
import { ALL_PERMISSIONS } from '../constants/permissions.js';
import getTenantUserModel from '../models/User.js';
import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizePermission from '../middleware/authorizePermission.js';

const router = express.Router();

// Step 1: Resolve the tenant.
router.use(tenantResolver);

router.use(authenticateUser);

// GET /api/tenant/roles
// Requires roles.view permission.
router.get(
  '/',
  authorizePermission('roles.view'),
  async (req, res) => {
    try {
      const Role = getTenantRoleModel(req.tenantDb);
      const roles = await Role.find().sort({ name: 1 });

      res.status(200).json({
        success: true,
        count: roles.length,
        roles,
      });
    } catch (error) {
      console.error('Fetch roles error:', error.message);

      res.status(500).json({
        success: false,
        message: 'Unable to fetch roles.',
      });
    }
  }
);

// GET /api/tenant/roles/permissions
// Requires roles.view permission.
router.get(
  '/permissions',
  authorizePermission('roles.view'),
  (req, res) => {
    res.status(200).json({
      success: true,
      permissions: ALL_PERMISSIONS,
    });
  }
);

// POST /api/tenant/roles
// Requires roles.create permission.
router.post(
  '/',
  authorizePermission('roles.create'),
  async (req, res) => {
    try {
      const { name, description = '', permissions = [] } = req.body;

      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Role name is required.',
        });
      }

      if (!Array.isArray(permissions)) {
        return res.status(400).json({
          success: false,
          message: 'Permissions must be an array.',
        });
      }

      const normalizedName = name.trim().toLowerCase();

      if (['admin', 'manager', 'viewer'].includes(normalizedName)) {
        return res.status(400).json({
          success: false,
          message: 'This role name is reserved.',
        });
      }

      const invalidPermissions = permissions.filter(
        (permission) => !ALL_PERMISSIONS.includes(permission)
      );

      if (invalidPermissions.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'One or more permissions are invalid.',
          invalidPermissions,
        });
      }

      const Role = getTenantRoleModel(req.tenantDb);

      const existingRole = await Role.findOne({
        name: normalizedName,
      });

      if (existingRole) {
        return res.status(409).json({
          success: false,
          message: 'A role with this name already exists.',
        });
      }

      const role = await Role.create({
        name: normalizedName,
        description,
        permissions,
        isSystemRole: false,
      });

      res.status(201).json({
        success: true,
        message: 'Custom role created successfully.',
        role,
      });
    } catch (error) {
      console.error('Create role error:', error.message);

      res.status(500).json({
        success: false,
        message: 'Unable to create role.',
      });
    }
  }
);

// PUT /api/tenant/roles/:id
// Requires roles.update permission.
router.put(
  '/:id',
  authorizePermission('roles.update'),
  async (req, res) => {
    try {
      const { description, permissions } = req.body;

      if (permissions !== undefined && !Array.isArray(permissions)) {
        return res.status(400).json({
          success: false,
          message: 'Permissions must be an array.',
        });
      }

      if (
        permissions &&
        permissions.some(
          (permission) => !ALL_PERMISSIONS.includes(permission)
        )
      ) {
        return res.status(400).json({
          success: false,
          message: 'One or more permissions are invalid.',
        });
      }

      const Role = getTenantRoleModel(req.tenantDb);
      const role = await Role.findById(req.params.id);

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found.',
        });
      }

      if (role.isSystemRole) {
        return res.status(403).json({
          success: false,
          message: 'System roles cannot be modified.',
        });
      }

      if (description !== undefined) {
        role.description = description;
      }

      if (permissions !== undefined) {
        role.permissions = permissions;
      }

      await role.save();

      res.status(200).json({
        success: true,
        message: 'Role updated successfully.',
        role,
      });
    } catch (error) {
      console.error('Update role error:', error.message);

      res.status(500).json({
        success: false,
        message: 'Unable to update role.',
      });
    }
  }
);

// DELETE /api/tenant/roles/:id
// Requires roles.delete permission.


router.delete(
  '/:id',
  authorizePermission('roles.delete'),
  async (req, res) => {
    try {
      const Role = getTenantRoleModel(req.tenantDb);
      const User = getTenantUserModel(req.tenantDb);

      const role = await Role.findById(req.params.id);

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found.',
        });
      }

      if (role.isSystemRole) {
        return res.status(403).json({
          success: false,
          message: 'System roles cannot be deleted.',
        });
      }

      const assignedUsers = await User.countDocuments({
        roleId: role._id,
      });

      if (assignedUsers > 0) {
        return res.status(409).json({
          success: false,
          message: 'Cannot delete a role assigned to existing users.',
          assignedUsers,
        });
      }

      await role.deleteOne();

      return res.status(200).json({
        success: true,
        message: 'Role deleted successfully.',
      });
    } catch (error) {
      console.error('Delete role error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to delete role.',
      });
    }
  }
);


export default router;
