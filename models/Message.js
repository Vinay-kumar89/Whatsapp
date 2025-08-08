const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  wa_id: {
    type: String,
    required: true,
    index: true
  },
  meta_msg_id: {
    type: String,
    required: true,
    unique: true
  },
  from: {
    type: String,
    required: true
  },
  to: {
    type: String,
    required: true
  },
  message_body: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent'
  },
  message_type: {
    type: String,
    default: 'text'
  },
  user_name: {
    type: String,
    required: true
  },
  user_number: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient querying
messageSchema.index({ wa_id: 1, timestamp: -1 });

module.exports = mongoose.model('Message', messageSchema);

