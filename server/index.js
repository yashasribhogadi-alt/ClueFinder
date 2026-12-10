import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { connectDB, getDatabaseStatus } from './config/db.js';
import itemRoutes from './routes/itemRoutes.js';

// Load variables from server/.env into process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Middleware: allow requests from our React frontend & parse JSON request bodies
app.use(
  cors({
    origin: CLIENT_URL,
  })
);
app.use(express.json());

// API Routes
app.use('/api/items', itemRoutes);

// Health check route to verify the backend server and database status
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'ClueFinder AI backend server is running',
    environment: NODE_ENV,
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Connect to MongoDB, then start listening for incoming HTTP requests
async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT} (${NODE_ENV})`);
  });
}

startServer();
