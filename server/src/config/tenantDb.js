
import mongoose from 'mongoose';

const tenantConnections = new Map();

const getTenantConnection = async (databaseName) => {
  if (!databaseName) {
    throw new Error('Tenant database name is required');
  }

  // Reuse an existing connection.
  if (tenantConnections.has(databaseName)) {
    return tenantConnections.get(databaseName);
  }

  const connection = mongoose.createConnection(
    process.env.MONGODB_URI,
    {
      dbName: databaseName,
      maxPoolSize: 10,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 5000,
    }
  );

  try {
    await connection.asPromise();

    tenantConnections.set(databaseName, connection);

    console.log(`Tenant database connected: ${databaseName}`);

    return connection;
  } catch (error) {
    await connection.close().catch(() => {});
    throw error;
  }
};

// IMPORTANT: Default export
export default getTenantConnection;
