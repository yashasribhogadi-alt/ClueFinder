import mongoose from 'mongoose';

// Connect to MongoDB using the MONGODB_URI environment variable.
export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn('MONGODB_URI is not set in server/.env. Skipping MongoDB connection.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully.');
    return true;
  } catch (error) {
    // Log only the error name to avoid ever exposing connection strings or credentials.
    console.error(`MongoDB connection failed (${error.name || 'Error'}). Check your MONGODB_URI and network access.`);
    return false;
  }
}

export function getDatabaseStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
