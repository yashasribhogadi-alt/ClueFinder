import express from 'express';
import mongoose from 'mongoose';
import Item from '../models/Item.js';
import { findAllMatchPairs, findMatches } from '../utils/matcher.js';

const router = express.Router();

// Middleware to return a fast, helpful error if MongoDB is not connected
function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: 'Database is not connected yet. Check your MongoDB connection.',
    });
  }
  return next();
}

// GET /api/items - Retrieve all Lost & Found items (newest first)
router.get('/', requireDatabase, async (req, res) => {
  try {
    const filter = {};
    const { type, category } = req.query;

    if (type && ['lost', 'found'].includes(String(type).toLowerCase())) {
      filter.type = String(type).toLowerCase();
    }

    if (category && category !== 'All') {
      filter.category = String(category);
    }

    const items = await Item.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ items });
  } catch (error) {
    console.error(`Failed to retrieve items (${error.name})`);
    return res.status(500).json({ error: 'Failed to retrieve items from database' });
  }
});

// GET /api/items/matches - Retrieve suggested Lost & Found match pairs across MongoDB
router.get('/matches', requireDatabase, async (req, res) => {
  try {
    const [lostItems, foundItems] = await Promise.all([
      Item.find({ type: 'lost' }).sort({ createdAt: -1 }).lean(),
      Item.find({ type: 'found' }).sort({ createdAt: -1 }).lean(),
    ]);

    const matches = findAllMatchPairs(lostItems, foundItems);
    return res.status(200).json({ matches });
  } catch (error) {
    console.error(`Failed to compute match pairs (${error.name})`);
    return res.status(500).json({ error: 'Failed to retrieve suggested matches' });
  }
});

// GET /api/items/:id/matches - Retrieve suggested matches for a specific item ID
router.get('/:id/matches', requireDatabase, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid item ID format' });
    }

    const item = await Item.findById(id).lean();
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    const oppositeType = item.type === 'lost' ? 'found' : 'lost';
    const oppositeItems = await Item.find({ type: oppositeType })
      .sort({ createdAt: -1 })
      .lean();

    const matches = findMatches(item, oppositeItems);
    return res.status(200).json({ item, matches });
  } catch (error) {
    console.error(`Failed to retrieve matches for item (${error.name})`);
    return res.status(500).json({ error: 'Failed to retrieve suggested matches' });
  }
});

// POST /api/items - Submit a new Lost or Found item and return suggested matches
router.post('/', requireDatabase, async (req, res) => {
  try {
    const {
      title,
      name,
      description,
      category,
      location,
      date,
      contactDetails,
      contact,
      type,
      clue,
      safeSpot,
      reporter,
    } = req.body;

    const normalizedType = type ? String(type).toLowerCase().trim() : '';

    const item = await Item.create({
      title: title || name,
      description,
      category,
      location,
      date,
      contactDetails: contactDetails || contact,
      type: normalizedType,
      clue: clue || undefined,
      safeSpot: normalizedType === 'found' ? safeSpot : undefined,
      reporter: reporter || undefined,
    });

    const oppositeType = item.type === 'lost' ? 'found' : 'lost';
    const oppositeItems = await Item.find({ type: oppositeType })
      .sort({ createdAt: -1 })
      .lean();

    const matches = findMatches(item.toObject(), oppositeItems);

    return res.status(201).json({ item, matches });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }

    console.error(`Failed to save item (${error.name})`);
    return res.status(500).json({ error: 'Failed to save item to database' });
  }
});

export default router;
