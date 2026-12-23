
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

    // Organization profile
    organization: {
      email: {
        type: String,
        default: '',
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        default: '',
        trim: true,
      },
      website: {
        type: String,
        default: '',
        trim: true,
      },
      industry: {
        type: String,
        default: '',
        trim: true,
      },
      address: {
        street: { type: String, default: '' },
        city: { type: String, default: '' },
        state: { type: String, default: '' },
        country: { type: String, default: '' },
        postalCode: { type: String, default: '' },
      },
    },

    // Tenant-specific settings
    settings: {
      timezone: {
        type: String,
        default: 'Asia/Kolkata',
      },
      language: {
        type: String,
        default: 'en',
      },
      dateFormat: {
        type: String,
        default: 'DD/MM/YYYY',
      },
    },

    // White-label branding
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
