
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from the .env file');
    }

    await mongoose.connect(process.env.MONGODB_URI, {
  dbName: 'tenantos_master',
  serverSelectionTimeoutMS: 10000,
});

    console.log('MongoDB connected successfully!');
    console.log('Database: tenantos_master');
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    process.exit(1);
  }
};

export default connectDB;
