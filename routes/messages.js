const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

// Get all conversations
router.get('/conversations', async (req, res) => {
  try {
    const conversations = await Conversation.find()
      .sort({ last_message_time: -1 });
    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages for a specific conversation
router.get('/conversations/:wa_id/messages', async (req, res) => {
  try {
    const { wa_id } = req.params;
    const messages = await Message.find({ wa_id })
      .sort({ timestamp: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send a new message
router.post('/messages', async (req, res) => {
  try {
    const {
      wa_id,
      from,
      to,
      message_body,
      user_name,
      user_number
    } = req.body;

    // Generate a unique meta_msg_id
    const meta_msg_id = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const message = new Message({
      wa_id,
      meta_msg_id,
      from,
      to,
      message_body,
      user_name,
      user_number,
      status: 'sent'
    });

    await message.save();

    // Update or create conversation
    await Conversation.findOneAndUpdate(
      { wa_id },
      {
        user_name,
        user_number,
        last_message: message_body,
        last_message_time: new Date()
      },
      { upsert: true, new: true }
    );

    // Emit the message via WebSocket
    req.io.emit('new_message', message);

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update message status
router.patch('/messages/:meta_msg_id/status', async (req, res) => {
  try {
    const { meta_msg_id } = req.params;
    const { status } = req.body;

    const message = await Message.findOneAndUpdate(
      { meta_msg_id },
      { status },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Emit status update via WebSocket
    req.io.emit('message_status_update', { meta_msg_id, status });

    res.json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

