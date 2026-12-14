
import express from 'express';
import Tenant from '../models/Tenant.js';

const router = express.Router();

// Register a new tenant
router.post('/register', async (req, res) => {
  try {
    const { name, slug, databaseName } = req.body;

    if (!name || !slug || !databaseName) {
      return res.status(400).json({
        success: false,
        message: 'Name, slug and database name are required.',
      });
    }

    const normalizedSlug = slug.toLowerCase().trim();

    const existingTenant = await Tenant.findOne({
      $or: [
        { slug: normalizedSlug },
        { databaseName },
      ],
    });

    if (existingTenant) {
      return res.status(409).json({
        success: false,
        message: 'Tenant slug or database name already exists.',
      });
    }

    const tenant = await Tenant.create({
      name: name.trim(),
      slug: normalizedSlug,
      databaseName: databaseName.trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Tenant registered successfully.',
      tenant,
    });
  } catch (error) {
    console.error('Tenant registration error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to register tenant.',
    });
  }
});

export default router;
