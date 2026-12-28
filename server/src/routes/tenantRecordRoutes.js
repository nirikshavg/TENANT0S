
import express from 'express';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import getTenantRecordModel from '../models/TenantRecord.js';

const router = express.Router();

// Resolve the tenant before accessing its database.
router.use(tenantResolver);

// Require an authenticated user for every record operation.
router.use(authenticateUser);

// CREATE a record in the current tenant's database.
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required.',
      });
    }

    const TenantRecord = getTenantRecordModel(req.tenantDb);

    const record = await TenantRecord.create({
      title: title.trim(),
      description,
    });

    return res.status(201).json({
      success: true,
      message: 'Tenant record created successfully.',
      record,
    });
  } catch (error) {
    console.error('Record creation error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to create tenant record.',
    });
  }
});

// GET records from the current tenant's database.
router.get('/', async (req, res) => {
  try {
    const TenantRecord = getTenantRecordModel(req.tenantDb);

    const records = await TenantRecord.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      tenant: req.tenant.slug,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error('Record retrieval error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve tenant records.',
    });
  }
});

export default router;
