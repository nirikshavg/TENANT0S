
import express from 'express';

import tenantResolver from '../middleware/tenantResolver.js';
import authenticateUser from '../middleware/authenticateUser.js';
import authorizePermission from '../middleware/authorizePermission.js';

import getWorkspaceModel from '../models/Workspace.js';
import getActivityModel from '../models/Activity.js';

const router = express.Router();

// Resolve tenant and authenticate every workspace request.
router.use(tenantResolver);
router.use(authenticateUser);

// Reusable activity logging function.
// Activity logging failure should not break the main operation.
const logActivity = async (
  tenantDb,
  userId,
  action,
  description,
  workspaceId,
  metadata = {}
) => {
  try {
    const Activity = getActivityModel(tenantDb);

    await Activity.create({
      action,
      description,
      entityType: 'workspace',
      entityId: workspaceId,
      performedBy: userId,
      metadata,
    });
  } catch (error) {
    console.error('Workspace activity logging error:', error.message);
  }
};

// CREATE workspace
router.post(
  '/',
  authorizePermission('workspaces.create'),
  async (req, res) => {
    try {
      const { name, description } = req.body;

      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Workspace name is required.',
        });
      }

      if (
        description !== undefined &&
        typeof description !== 'string'
      ) {
        return res.status(400).json({
          success: false,
          message: 'Description must be a string.',
        });
      }

      const Workspace = getWorkspaceModel(req.tenantDb);

      const workspace = await Workspace.create({
        name: name.trim(),
        description: description?.trim() || '',
        createdBy: req.user._id,
      });

      await logActivity(
        req.tenantDb,
        req.user._id,
        'created',
        `Created workspace "${workspace.name}"`,
        workspace._id,
        {
          workspaceName: workspace.name,
        }
      );

      return res.status(201).json({
        success: true,
        message: 'Workspace created successfully.',
        workspace,
      });
    } catch (error) {
      console.error('Workspace creation error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to create workspace.',
      });
    }
  }
);

// GET all workspaces
router.get(
  '/',
  authorizePermission('workspaces.view'),
  async (req, res) => {
    try {
      const Workspace = getWorkspaceModel(req.tenantDb);

      const workspaces = await Workspace.find()
        .sort({ createdAt: -1 })
        .populate('createdBy', 'name email');

      return res.status(200).json({
        success: true,
        tenant: req.tenant.slug,
        count: workspaces.length,
        workspaces,
      });
    } catch (error) {
      console.error('Workspace retrieval error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to retrieve workspaces.',
      });
    }
  }
);

// GET workspace by ID
router.get(
  '/:id',
  authorizePermission('workspaces.view'),
  async (req, res) => {
    try {
      if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid workspace ID.',
        });
      }

      const Workspace = getWorkspaceModel(req.tenantDb);

      const workspace = await Workspace.findById(req.params.id)
        .populate('createdBy', 'name email');

      if (!workspace) {
        return res.status(404).json({
          success: false,
          message: 'Workspace not found.',
        });
      }

      return res.status(200).json({
        success: true,
        workspace,
      });
    } catch (error) {
      console.error('Workspace retrieval error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to retrieve workspace.',
      });
    }
  }
);

// UPDATE workspace
router.put(
  '/:id',
  authorizePermission('workspaces.update'),
  async (req, res) => {
    try {
      if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid workspace ID.',
        });
      }

      const { name, description, status } = req.body;

      const updates = {};

      if (name !== undefined) {
        if (typeof name !== 'string' || !name.trim()) {
          return res.status(400).json({
            success: false,
            message: 'Workspace name must be a non-empty string.',
          });
        }

        updates.name = name.trim();
      }

      if (description !== undefined) {
        if (typeof description !== 'string') {
          return res.status(400).json({
            success: false,
            message: 'Description must be a string.',
          });
        }

        updates.description = description.trim();
      }

      if (status !== undefined) {
        if (!['active', 'archived'].includes(status)) {
          return res.status(400).json({
            success: false,
            message: 'Status must be active or archived.',
          });
        }

        updates.status = status;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Provide at least one field to update.',
        });
      }

      const Workspace = getWorkspaceModel(req.tenantDb);

      const workspace = await Workspace.findByIdAndUpdate(
        req.params.id,
        updates,
        {
          new: true,
          runValidators: true,
        }
      ).populate('createdBy', 'name email');

      if (!workspace) {
        return res.status(404).json({
          success: false,
          message: 'Workspace not found.',
        });
      }

      await logActivity(
        req.tenantDb,
        req.user._id,
        'updated',
        `Updated workspace "${workspace.name}"`,
        workspace._id,
        {
          workspaceName: workspace.name,
          changes: updates,
        }
      );

      return res.status(200).json({
        success: true,
        message: 'Workspace updated successfully.',
        workspace,
      });
    } catch (error) {
      console.error('Workspace update error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to update workspace.',
      });
    }
  }
);

// DELETE workspace
router.delete(
  '/:id',
  authorizePermission('workspaces.delete'),
  async (req, res) => {
    try {
      if (!/^[a-fA-F0-9]{24}$/.test(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid workspace ID.',
        });
      }

      const Workspace = getWorkspaceModel(req.tenantDb);

      const workspace = await Workspace.findByIdAndDelete(
        req.params.id
      );

      if (!workspace) {
        return res.status(404).json({
          success: false,
          message: 'Workspace not found.',
        });
      }

      await logActivity(
        req.tenantDb,
        req.user._id,
        'deleted',
        `Deleted workspace "${workspace.name}"`,
        workspace._id,
        {
          workspaceName: workspace.name,
        }
      );

      return res.status(200).json({
        success: true,
        message: 'Workspace deleted successfully.',
      });
    } catch (error) {
      console.error('Workspace deletion error:', error.message);

      return res.status(500).json({
        success: false,
        message: 'Unable to delete workspace.',
      });
    }
  }
);

export default router;
