
import Tenant from '../models/Tenant.js';
import getTenantConnection from '../config/tenantDb.js';
import seedTenantRoles from '../services/seedTenantRoles.js';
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

    // Find tenant in the master database.
    const tenant = await Tenant.findOne({
      slug: tenantSlug,
      status: 'active',
    });
    console.log('--- TENANT DEBUG ---');
console.log('Request hostname:', hostname);
console.log('Resolved tenant:', tenant?.slug);
console.log('Database name:', tenant?.databaseName);
console.log('--------------------');

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: 'Tenant not found or inactive.',
      });
    }

    // Connect to the tenant's separate database.
    const tenantDb = await getTenantConnection(tenant.databaseName);
    await seedTenantRoles(tenantDb);
    console.log('Requested database:', tenant.databaseName);
console.log('Actual connected database:', tenantDb.name);
console.log('Connection ID:', tenantDb.id);

    // Attach tenant information and database connection.
    req.tenant = tenant;
    req.tenantDb = tenantDb;

    next();
  } catch (error) {
    console.error('Tenant resolution error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to resolve tenant.',
    });
  }
};

export default tenantResolver;
