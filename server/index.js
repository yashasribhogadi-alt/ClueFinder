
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

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

// Connect to MongoDB for Vercel requests
if (process.env.VERCEL === '1') {
  app.use(async (req, res, next) => {
    const connected = await connectDB();

    if (!connected) {
      return res.status(503).json({
        status: 'error',
        message: 'Database unavailable',
      });
    }

    next();
  });
}

// API routes
app.use('/api/items', itemRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'ClueFinder AI backend server is running',
    environment: NODE_ENV,
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

// Start local server only outside Vercel
if (process.env.VERCEL !== '1') {
  async function startServer() {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} (${NODE_ENV})`);
    });
  }

  startServer();
}

export default app;
