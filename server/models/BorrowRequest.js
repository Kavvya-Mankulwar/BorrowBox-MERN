const mongoose = require('mongoose');

const REQUEST_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Active',
  'Returned',
  'Cancelled',
];

const borrowRequestSchema = new mongoose.Schema(
  {
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    lender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    returnDate: {
      type: Date,
      required: [true, 'Expected return date is required'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'Pending',
      index: true,
    },
    returnRequested: {
      type: Boolean,
      default: false,
    },
    returnedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const BorrowRequest = mongoose.model('BorrowRequest', borrowRequestSchema);
BorrowRequest.STATUSES = REQUEST_STATUSES;

module.exports = BorrowRequest;
