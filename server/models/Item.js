import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    date: {
      type: String,
      required: [true, 'Date is required'],
      trim: true,
    },
    contactDetails: {
      type: String,
      required: [true, 'Contact details are required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Item type (lost or found) is required'],
      enum: {
        values: ['lost', 'found'],
        message: 'Type must be either lost or found',
      },
      lowercase: true,
      trim: true,
    },
    clue: {
      type: String,
      default: 'No extra verification clue provided',
      trim: true,
    },
    safeSpot: {
      type: String,
      trim: true,
    },
    reporter: {
      type: String,
      default: 'Campus Member',
      trim: true,
    },
    status: {
      type: String,
      default() {
        return this.type === 'lost' ? 'Searching' : 'Awaiting Owner';
      },
    },
    accentColor: {
      type: String,
      default() {
        return this.type === 'lost' ? '#d97706' : '#059669';
      },
    },
  },
  {
    timestamps: true,
  }
);

const Item = mongoose.model('Item', itemSchema);

export default Item;
