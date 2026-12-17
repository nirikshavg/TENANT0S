
import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: '',
    },
    permissions: {
      type: [String],
      default: [],
    },
    isSystemRole: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

roleSchema.index({ name: 1 }, { unique: true });

const getTenantRoleModel = (tenantDb) => {
  if (tenantDb.models.Role) {
    return tenantDb.models.Role;
  }

  return tenantDb.model('Role', roleSchema);
};

export default getTenantRoleModel;
