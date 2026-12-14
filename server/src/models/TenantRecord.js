
import mongoose from 'mongoose';

const tenantRecordSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const getTenantRecordModel = (tenantDb) => {
  if (tenantDb.models.TenantRecord) {
    return tenantDb.models.TenantRecord;
  }

  return tenantDb.model('TenantRecord', tenantRecordSchema);
};

export default getTenantRecordModel;
