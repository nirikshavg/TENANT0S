
import Tenant from '../models/Tenant.js';

const tenantResolver = async (req, res, next) => {
  try {
    const hostname = req.hostname.toLowerCase();
    const parts = hostname.split('.');

    let tenantSlug;

    if (hostname.endsWith('.localhost')) {
      tenantSlug = parts[0];
    } else if (parts.length > 2) {
      tenantSlug = parts[0];
    }

    if (!tenantSlug || tenantSlug === 'www') {
      return res.status(400).json({
        success: false,
        message: 'Tenant subdomain is required.',
      });
    }

    const tenant = await Tenant.findOne({
      slug: tenantSlug,
      status: 'active',
    });

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found or inactive.',
      });
    }

    req.tenant = tenant;

    next();
  } catch (error) {
    console.error('Tenant resolution error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to resolve tenant.',
    });
  }
};

// This export is essential!
export default tenantResolver;
