
import getTenantRoleModel from '../models/Role.js';

const authorizePermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      // Check whether the user is authenticated.
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required.',
        });
      }

      // Check whether tenant database is available.
      if (!req.tenantDb) {
        return res.status(400).json({
          success: false,
          message: 'Tenant database not found.',
        });
      }

      // Check whether the user has an assigned role.
      if (!req.user.roleId) {
        return res.status(403).json({
          success: false,
          message: 'No role assigned to this user.',
        });
      }

      // Find the role inside the current tenant database.
      const Role = getTenantRoleModel(req.tenantDb);

      const role = await Role.findById(req.user.roleId);

      if (!role) {
        return res.status(403).json({
          success: false,
          message: 'Assigned role not found.',
        });
      }

      // Check the required permission.
      if (!role.permissions.includes(requiredPermission)) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to perform this action.',
        });
      }

      req.userRole = role;

      next();
    } catch (error) {
      console.error('Permission authorization error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to verify user permissions.',
      });
    }
  };
};

export default authorizePermission;
