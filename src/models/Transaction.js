const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount must be zero or greater']
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: ['income', 'expense']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

transactionSchema.index({ date: -1 });
transactionSchema.index({ type: 1, isDeleted: 1 });
transactionSchema.index({ category: 1, isDeleted: 1 });
transactionSchema.index({ createdBy: 1, isDeleted: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);