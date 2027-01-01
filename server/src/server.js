
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import connectDB from './config/db.js';
import tenantRoutes from './routes/tenantRoutes.js';
import tenantInfoRoutes from './routes/tenantInfoRoutes.js';
import tenantRecordRoutes from './routes/tenantRecordRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import workspaceRoutes from './routes/workspaceRoutes.js';
import activityRoutes from './routes/activityRoutes.js';

const app = express();

app.use(helmet());

app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:5173',
      'http://acme.localhost:5173',
      'http://northstar.localhost:5173',
    ];

    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use('/api/tenants', tenantRoutes);
app.use('/api/tenant', tenantInfoRoutes);
app.use('/api/tenant/records', tenantRecordRoutes);
app.use('/api/tenant/roles', roleRoutes);
app.use('/api/tenant/users', userRoutes);
app.use('/api/tenant/workspaces', workspaceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tenant/activities', activityRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TenantOS API is running!',
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`TenantOS server running on port ${PORT}`);
  });
};

startServer();
