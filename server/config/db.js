
import mongoose from 'mongoose';

let connectionPromise;

export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error('MONGODB_URI is not configured.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    connectionPromise ??= mongoose.connect(mongoUri);
    await connectionPromise;
    console.log('MongoDB connected successfully.');
    return true;
  } catch (error) {
    connectionPromise = undefined;
    console.error(`MongoDB connection failed (${error.name || 'Error'}).`);
    return false;
  }
}

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1
    ? 'connected'
    : 'disconnected';
}
