# TenantOS Architecture

## Main Components

- Client: React application
- Server: Express.js API
- Master Database: Tenant registry
- Tenant Databases: Isolated tenant data

## Request Flow

1. User visits a tenant subdomain.
2. Server identifies the tenant.
3. Server validates the tenant against the master database.
4. Server connects to the appropriate tenant database.
5. Application applies tenant-specific branding and permissions.

## Security Principles

- Tenant data isolation
- Server-side tenant validation
- Secure authentication
- Role-based authorization
- Environment-based secrets