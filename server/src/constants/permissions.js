
const permissions = {
  ORGANIZATIONS: [
    'organizations.view',
    'organizations.create',
    'organizations.update',
    'organizations.delete',
  ],

  WORKSPACES: [
    'workspaces.view',
    'workspaces.create',
    'workspaces.update',
    'workspaces.delete',
  ],

  MEMBERS: [
    'members.view',
    'members.invite',
    'members.update',
    'members.remove',
  ],

  ROLES: [
    'roles.view',
    'roles.create',
    'roles.update',
    'roles.delete',
    'roles.assign',
  ],

  BILLING: [
    'billing.view',
    'billing.manage',
  ],

  SETTINGS: [
    'settings.view',
    'settings.update',
  ],

  ACTIVITY: [
    'activity.view',
  ],
};

export const ALL_PERMISSIONS = Object.values(permissions).flat();

export const DEFAULT_ROLES = [
  {
    name: 'admin',
    description: 'Full access to the tenant workspace.',
    permissions: ALL_PERMISSIONS,
    isSystemRole: true,
  },
  {
    name: 'manager',
    description: 'Manage workspaces, members and records.',
    permissions: [
      'organizations.view',
      'workspaces.view',
      'workspaces.create',
      'workspaces.update',
      'members.view',
      'members.invite',
      'members.update',
      'roles.view',
      'activity.view',
    ],
    isSystemRole: true,
  },
  {
    name: 'viewer',
    description: 'Read-only access to permitted resources.',
    permissions: [
      'organizations.view',
      'workspaces.view',
      'members.view',
      'roles.view',
      'activity.view',
    ],
    isSystemRole: true,
  },
];

export default permissions;
