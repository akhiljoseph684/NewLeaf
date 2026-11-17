import mongoose from 'mongoose';
import { ENV } from './env.js';

let isConnected = false;

export const connectDB = async (): Promise<boolean> => {
  if (isConnected) {
    return true;
  }

  try {
    const conn = await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error: any) {
    console.error(`[Database Warning] MongoDB connection error: ${error.message}`);
    console.log(`[Database Notice] Please ensure MongoDB Atlas or local MongoDB is running at ${ENV.MONGODB_URI}`);
    return false;
  }
};

export const getDBConnectionStatus = () => isConnected;

