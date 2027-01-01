
import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    entityType: {
      type: String,
      required: true,
      enum: [
        'user',
        'workspace',
        'role',
        'organization',
        'settings',
        'branding',
        'authentication',
        'record',
      ],
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const getActivityModel = (tenantDb) => {
  if (tenantDb.models.Activity) {
    return tenantDb.models.Activity;
  }

  return tenantDb.model('Activity', activitySchema);
};

export default getActivityModel;
