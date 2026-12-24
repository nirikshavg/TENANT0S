
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';
import tenantRoutes from './routes/tenantRoutes.js';
import tenantInfoRoutes from './routes/tenantInfoRoutes.js';
import tenantRecordRoutes from './routes/tenantRecordRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import userRoutes from './routes/userRoutes.js';
import authRoutes from './routes/authRoutes.js';
import workspaceRoutes from './routes/workspaceRoutes.js';
const app = express();

app.use(helmet());


app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json());
app.use('/api/tenants', tenantRoutes);
app.use('/api/tenant', tenantInfoRoutes);
app.use('/api/tenant/records', tenantRecordRoutes);
app.use('/api/tenant/roles', roleRoutes);
app.use('/api/tenant/users', userRoutes);
app.use('/api/tenant/workspaces', workspaceRoutes);
app.use('/api/auth', authRoutes);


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
