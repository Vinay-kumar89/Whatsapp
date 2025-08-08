const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

// Webhook payload processor
router.post('/webhook', async (req, res) => {
  try {
    const payload = req.body;
    console.log('Received webhook payload:', JSON.stringify(payload, null, 2));

    // Process the webhook payload based on WhatsApp Business API structure
    if (payload.entry && payload.entry.length > 0) {
      for (const entry of payload.entry) {
        if (entry.changes && entry.changes.length > 0) {
          for (const change of entry.changes) {
            if (change.value && change.value.messages) {
              // Process incoming messages
              await processMessages(change.value.messages, req.io);
            }
            if (change.value && change.value.statuses) {
              // Process status updates
              await processStatusUpdates(change.value.statuses, req.io);
            }
          }
        }
      }
    }

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: error.message });
  }
});

async function processMessages(messages, io) {
  for (const msg of messages) {
    try {
      const message = new Message({
        wa_id: msg.from,
        meta_msg_id: msg.id,
        from: msg.from,
        to: msg.to || 'business_number',
        message_body: msg.text ? msg.text.body : 'Media message',
        user_name: msg.profile?.name || 'Unknown User',
        user_number: msg.from,
        timestamp: new Date(parseInt(msg.timestamp) * 1000),
        status: 'delivered'
      });

      await message.save();

      // Update conversation
      await Conversation.findOneAndUpdate(
        { wa_id: msg.from },
        {
          user_name: msg.profile?.name || 'Unknown User',
          user_number: msg.from,
          last_message: message.message_body,
          last_message_time: message.timestamp,
          $inc: { unread_count: 1 }
        },
        { upsert: true, new: true }
      );

      // Emit real-time update
      io.emit('new_message', message);
    } catch (error) {
      console.error('Error processing message:', error);
    }
  }
}

async function processStatusUpdates(statuses, io) {
  for (const status of statuses) {
    try {
      const message = await Message.findOneAndUpdate(
        { meta_msg_id: status.id },
        { status: status.status },
        { new: true }
      );

      if (message) {
        // Emit status update
        io.emit('message_status_update', {
          meta_msg_id: status.id,
          status: status.status
        });
      }
    } catch (error) {
      console.error('Error processing status update:', error);
    }
  }
}

module.exports = router;

