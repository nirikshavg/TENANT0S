
import express from 'express';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizePermission from '../middleware/authorizePermission.js';
import getActivityModel from '../models/Activity.js';

const router = express.Router();

// Resolve tenant and authenticate user.
router.use(tenantResolver);
router.use(authenticateUser);

// GET all activities for the current tenant.
router.get(
  '/',
  authorizePermission('activity.view'),
  async (req, res) => {
    try {
      const Activity = getActivityModel(req.tenantDb);

      const {
        search = '',
        entityType = '',
        page = 1,
        limit = 20,
      } = req.query;

      const pageNumber = Math.max(1, Number(page) || 1);
      const limitNumber = Math.min(
        100,
        Math.max(1, Number(limit) || 20)
      );

      const filter = {};

      if (entityType) {
        filter.entityType = entityType;
      }

      if (search.trim()) {
        filter.$or = [
          { action: { $regex: search.trim(), $options: 'i' } },
          { description: { $regex: search.trim(), $options: 'i' } },
        ];
      }

      const [activities, total] = await Promise.all([
        Activity.find(filter)
          .populate('performedBy', 'name email')
          .sort({ createdAt: -1 })
          .skip((pageNumber - 1) * limitNumber)
          .limit(limitNumber),

        Activity.countDocuments(filter),
      ]);

      res.status(200).json({
        success: true,
        activities,
        pagination: {
          total,
          page: pageNumber,
          limit: limitNumber,
          totalPages: Math.ceil(total / limitNumber),
        },
      });
    } catch (error) {
      console.error('Get activities error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to fetch activity logs',
      });
    }
  }
);

// GET a single activity by ID.
router.get(
  '/:id',
  authorizePermission('activity.view'),
  async (req, res) => {
    try {
      const Activity = getActivityModel(req.tenantDb);

      const activity = await Activity.findById(req.params.id)
        .populate('performedBy', 'name email');

      if (!activity) {
        return res.status(404).json({
          success: false,
          message: 'Activity not found',
        });
      }

      res.status(200).json({
        success: true,
        activity,
      });
    } catch (error) {
      console.error('Get activity error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to fetch activity',
      });
    }
  }
);

export default router;
