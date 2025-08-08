const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

// Configuration
const config = {
  MONGODB_URI: 'mongodb://localhost:27017/whatsapp', // Replace with your MongoDB URI
  PAYLOAD_DIRECTORY: './sample-payloads' // Directory containing JSON payload files
};

// Connect to MongoDB
async function connectToDatabase() {
  try {
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Process a single message payload
async function processMessage(messageData) {
  try {
    const message = new Message({
      wa_id: messageData.wa_id,
      meta_msg_id: messageData.meta_msg_id || `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      from: messageData.from,
      to: messageData.to || 'business_number',
      message_body: messageData.message_body,
      user_name: messageData.user_name || 'Unknown User',
      user_number: messageData.user_number || messageData.from,
      timestamp: new Date(messageData.timestamp || Date.now()),
      status: messageData.status || 'delivered'
    });

    await message.save();
    console.log(`✓ Processed message: ${message.meta_msg_id}`);

    // Update or create conversation
    await Conversation.findOneAndUpdate(
      { wa_id: messageData.wa_id },
      {
        user_name: messageData.user_name || 'Unknown User',
        user_number: messageData.user_number || messageData.from,
        last_message: messageData.message_body,
        last_message_time: message.timestamp
      },
      { upsert: true, new: true }
    );

    return message;
  } catch (error) {
    console.error('Error processing message:', error);
    throw error;
  }
}

// Process status update
async function processStatusUpdate(statusData) {
  try {
    const message = await Message.findOneAndUpdate(
      { meta_msg_id: statusData.meta_msg_id },
      { status: statusData.status },
      { new: true }
    );

    if (message) {
      console.log(`✓ Updated status for message ${statusData.meta_msg_id}: ${statusData.status}`);
    } else {
      console.log(`⚠ Message not found for status update: ${statusData.meta_msg_id}`);
    }

    return message;
  } catch (error) {
    console.error('Error processing status update:', error);
    throw error;
  }
}

// Read and process all JSON files in the payload directory
async function processPayloadFiles() {
  try {
    const payloadDir = path.resolve(config.PAYLOAD_DIRECTORY);
    
    if (!fs.existsSync(payloadDir)) {
      console.error(`Payload directory not found: ${payloadDir}`);
      return;
    }

    const files = fs.readdirSync(payloadDir)
      .filter(file => file.endsWith('.json'));

    console.log(`Found ${files.length} JSON files to process`);

    for (const file of files) {
      console.log(`\nProcessing file: ${file}`);
      const filePath = path.join(payloadDir, file);
      const fileContent = fs.readFileSync(filePath, 'utf8');
      
      try {
        const payload = JSON.parse(fileContent);
        
        // Handle different payload structures
        if (payload.entry && Array.isArray(payload.entry)) {
          // WhatsApp Business API webhook format
          for (const entry of payload.entry) {
            if (entry.changes && Array.isArray(entry.changes)) {
              for (const change of entry.changes) {
                if (change.value) {
                  // Process messages
                  if (change.value.messages && Array.isArray(change.value.messages)) {
                    for (const message of change.value.messages) {
                      await processMessage({
                        wa_id: message.from,
                        meta_msg_id: message.id,
                        from: message.from,
                        to: message.to,
                        message_body: message.text ? message.text.body : 'Media message',
                        user_name: message.profile?.name || 'Unknown User',
                        user_number: message.from,
                        timestamp: new Date(parseInt(message.timestamp) * 1000),
                        status: 'delivered'
                      });
                    }
                  }
                  
                  // Process status updates
                  if (change.value.statuses && Array.isArray(change.value.statuses)) {
                    for (const status of change.value.statuses) {
                      await processStatusUpdate({
                        meta_msg_id: status.id,
                        status: status.status
                      });
                    }
                  }
                }
              }
            }
          }
        } else if (Array.isArray(payload)) {
          // Array of message objects
          for (const item of payload) {
            if (item.message_body) {
              await processMessage(item);
            } else if (item.meta_msg_id && item.status) {
              await processStatusUpdate(item);
            }
          }
        } else if (payload.message_body) {
          // Single message object
          await processMessage(payload);
        } else if (payload.meta_msg_id && payload.status) {
          // Single status update
          await processStatusUpdate(payload);
        }
        
      } catch (parseError) {
        console.error(`Error parsing JSON file ${file}:`, parseError);
      }
    }
    
    console.log('\n✓ All files processed successfully');
  } catch (error) {
    console.error('Error processing payload files:', error);
  }
}

// Main function
async function main() {
  console.log('WhatsApp Payload Processor');
  console.log('========================\n');
  
  await connectToDatabase();
  await processPayloadFiles();
  
  console.log('\nClosing database connection...');
  await mongoose.connection.close();
  console.log('Done!');
}

// Run the script
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  processMessage,
  processStatusUpdate,
  processPayloadFiles
};

