
import getTenantRoleModel from '../models/Role.js';
import { DEFAULT_ROLES } from '../constants/permissions.js';

const seedTenantRoles = async (tenantDb) => {
  const Role = getTenantRoleModel(tenantDb);

  const operations = DEFAULT_ROLES.map((role) => ({
    updateOne: {
      filter: { name: role.name },
      update: {
        $setOnInsert: role,
      },
      upsert: true,
    },
  }));

  await Role.bulkWrite(operations);

  console.log(`Default roles initialized for: ${tenantDb.name}`);
};

export default seedTenantRoles;
