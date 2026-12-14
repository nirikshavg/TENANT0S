
import express from 'express';
import tenantResolver from '../middleware/tenantResolver.js';
import getTenantRecordModel from '../models/TenantRecord.js';

const router = express.Router();

// Apply tenant resolution to every route.
router.use(tenantResolver);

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
      title,
      description,
    });

    res.status(201).json({
      success: true,
      message: 'Tenant record created successfully.',
      record,
    });
  } catch (error) {
    console.error('Record creation error:', error.message);

    res.status(500).json({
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

    res.status(200).json({
      success: true,
      tenant: req.tenant.slug,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error('Record retrieval error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve tenant records.',
    });
  }
});

export default router;
