const mongoose = require('mongoose');

/**
 * Complaint Schema
 * Stores user-submitted complaints along with AI analysis results.
 * Schema matches the exam specification exactly.
 */
const ComplaintSchema = new mongoose.Schema({
  // Complainant details
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },

  // Complaint details
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [10, 'Description must be at least 10 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Water Supply',
      'Electricity',
      'Roads & Infrastructure',
      'Sanitation & Garbage',
      'Public Safety',
      'Health Services',
      'Education',
      'Transportation',
      'Noise Pollution',
      'Other'
    ]
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true
  },

  // Status tracking
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending'
  },

  // AI Analysis sub-document (populated when /api/ai/analyze is called)
  aiAnalysis: {
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: null
    },
    department: { type: String, default: null },
    summary: { type: String, default: null },
    autoResponse: { type: String, default: null },
    analyzedAt: { type: Date, default: null }
  },

  // Reference to the user who submitted the complaint
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient location search
ComplaintSchema.index({ location: 'text', title: 'text', description: 'text' });
ComplaintSchema.index({ category: 1 });
ComplaintSchema.index({ status: 1 });

module.exports = mongoose.model('Complaint', ComplaintSchema);
