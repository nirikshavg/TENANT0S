
import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    databaseName: {
      type: String,
      required: true,
      unique: true,
    },

    status: {
      type: String,
      enum: ['active', 'suspended', 'pending'],
      default: 'active',
    },

    branding: {
      logo: {
        type: String,
        default: '',
      },
      primaryColor: {
        type: String,
        default: '#264741',
      },
      secondaryColor: {
        type: String,
        default: '#efeee5',
      },
    },
  },
  {
    timestamps: true,
  }
);

const Tenant = mongoose.model('Tenant', tenantSchema);

export default Tenant;
