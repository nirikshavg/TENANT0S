
import express from 'express';
import tenantResolver from '../middleware/tenantResolver.js';

const router = express.Router();

// Get current tenant information
router.get('/current', tenantResolver, (req, res) => {
  res.status(200).json({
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

// IMPORTANT: Export the router as default
export default router;
