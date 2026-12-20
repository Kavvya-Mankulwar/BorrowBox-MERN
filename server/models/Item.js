const mongoose = require('mongoose');

const ITEM_CATEGORIES = [
  'Cameras & Photography',
  'Books & Media',
  'Sports & Outdoors',
  'Tools & Hardware',
  'Travel & Luggage',
  'Electronics & Gadgets',
  'Home & Kitchen',
  'Other',
];

const ITEM_CONDITIONS = ['New', 'Good', 'Fair'];
const AVAILABILITY_STATUSES = ['Available', 'Unavailable'];

const itemSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ITEM_CATEGORIES,
        message: 'Invalid item category',
      },
      index: true,
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: {
        values: ITEM_CONDITIONS,
        message: 'Condition must be New, Good, or Fair',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    availabilityStatus: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: 'Available',
      index: true,
    },
    borrowingInstructions: {
      type: String,
      trim: true,
      maxlength: [1000, 'Borrowing instructions cannot exceed 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

itemSchema.index({ title: 'text', description: 'text', location: 'text' });

const Item = mongoose.model('Item', itemSchema);
Item.CATEGORIES = ITEM_CATEGORIES;
Item.CONDITIONS = ITEM_CONDITIONS;
Item.AVAILABILITY_STATUSES = AVAILABILITY_STATUSES;

module.exports = Item;
