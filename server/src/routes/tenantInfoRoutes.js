
import express from 'express';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizePermission from '../middleware/authorizePermission.js';

const router = express.Router();

// GET /api/tenant/current
// Get current tenant information.
router.get('/current', tenantResolver, (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Tenant resolved successfully.',
    tenant: {
      name: req.tenant.name,
      slug: req.tenant.slug,
      databaseName: req.tenant.databaseName,
      status: req.tenant.status,
      branding: req.tenant.branding,
    },
  });
});

// GET /api/tenant/organization
// Fetch organization profile.
router.get(
  '/organization',
  tenantResolver,
  authenticateUser,
  authorizePermission('organizations.view'),
  (req, res) => {
    return res.status(200).json({
      success: true,
      organization: {
        name: req.tenant.name,
        ...req.tenant.organization?.toObject?.(),
      },
    });
  }
);

// PUT /api/tenant/organization
// Update organization profile.
router.put(
  '/organization',
  tenantResolver,
  authenticateUser,
  authorizePermission('organizations.update'),
  async (req, res) => {
    try {
      const { name, email, phone, website, industry, address } = req.body;

      if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
          return res.status(400).json({
            success: false,
            message: 'A valid organization name is required.',
          });
        }

        req.tenant.name = name.trim();
      }

      const fields = { email, phone, website, industry };

      for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined) {
          if (typeof value !== 'string') {
            return res.status(400).json({
              success: false,
              message: `${key} must be a string.`,
            });
          }

          req.tenant.organization[key] = value.trim();
        }
      }

      if (address !== undefined) {
        if (
          typeof address !== 'object' ||
          address === null ||
          Array.isArray(address)
        ) {
          return res.status(400).json({
            success: false,
            message: 'Address must be a valid object.',
          });
        }

        const addressFields = [
          'street',
          'city',
          'state',
          'country',
          'postalCode',
        ];

        for (const key of addressFields) {
          if (address[key] !== undefined) {
            if (typeof address[key] !== 'string') {
              return res.status(400).json({
                success: false,
                message: `Address ${key} must be a string.`,
              });
            }

            req.tenant.organization.address[key] =
              address[key].trim();
          }
        }
      }

      await req.tenant.save();

      return res.status(200).json({
        success: true,
        message: 'Organization profile updated successfully.',
        organization: {
          name: req.tenant.name,
          ...req.tenant.organization?.toObject?.(),
        },
      });
    } catch (error) {
      console.error('Update organization error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to update organization profile.',
      });
    }
  }
);

// GET /api/tenant/settings
// Fetch tenant settings.
router.get(
  '/settings',
  tenantResolver,
  authenticateUser,
  authorizePermission('settings.view'),
  (req, res) => {
    return res.status(200).json({
      success: true,
      settings: req.tenant.settings,
    });
  }
);

// PUT /api/tenant/settings
// Update tenant settings.
router.put(
  '/settings',
  tenantResolver,
  authenticateUser,
  authorizePermission('settings.update'),
  async (req, res) => {
    try {
      const { timezone, language, dateFormat } = req.body;

      const allowedFields = {
        timezone,
        language,
        dateFormat,
      };

      for (const [key, value] of Object.entries(allowedFields)) {
        if (value !== undefined) {
          if (typeof value !== 'string' || !value.trim()) {
            return res.status(400).json({
              success: false,
              message: `${key} must be a non-empty string.`,
            });
          }

          req.tenant.settings[key] = value.trim();
        }
      }

      await req.tenant.save();

      return res.status(200).json({
        success: true,
        message: 'Tenant settings updated successfully.',
        settings: req.tenant.settings,
      });
    } catch (error) {
      console.error('Update tenant settings error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to update tenant settings.',
      });
    }
  }
);

// PUT /api/tenant/branding
// Update tenant white-label branding.
router.put(
  '/branding',
  tenantResolver,
  authenticateUser,
  authorizePermission('settings.update'),
  async (req, res) => {
    try {
      const { logo, primaryColor, secondaryColor } = req.body;

      const fields = {
        logo,
        primaryColor,
        secondaryColor,
      };

      for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined) {
          if (typeof value !== 'string') {
            return res.status(400).json({
              success: false,
              message: `${key} must be a string.`,
            });
          }

          if (
            key !== 'logo' &&
            !/^#[0-9A-Fa-f]{6}$/.test(value)
          ) {
            return res.status(400).json({
              success: false,
              message: `${key} must be a valid 6-digit hex color.`,
            });
          }

          req.tenant.branding[key] = value.trim();
        }
      }

      await req.tenant.save();

      return res.status(200).json({
        success: true,
        message: 'Tenant branding updated successfully.',
        branding: req.tenant.branding,
      });
    } catch (error) {
      console.error('Update tenant branding error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to update tenant branding.',
      });
    }
  }
);

export default router;
