const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  wa_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  user_name: {
    type: String,
    required: true
  },
  user_number: {
    type: String,
    required: true
  },
  last_message: {
    type: String,
    default: ''
  },
  last_message_time: {
    type: Date,
    default: Date.now
  },
  unread_count: {
    type: Number,
    default: 0
  },
  profile_picture: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Conversation', conversationSchema);

