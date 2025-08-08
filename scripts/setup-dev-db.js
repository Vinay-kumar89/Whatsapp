const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

let mongod;

const startDatabase = async () => {
  console.log('🚀 Starting in-memory MongoDB for development...');
  
  try {
    mongod = await MongoMemoryServer.create({
      instance: {
        port: 27017, // Try to use default port
        dbName: 'whatsapp'
      }
    });
    
    const uri = mongod.getUri();
    console.log('✅ In-memory MongoDB started at:', uri);
    
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Connected to in-memory MongoDB');
    
    // Insert sample data
    await insertSampleData();
    
    return uri;
  } catch (error) {
    console.error('❌ Error starting in-memory MongoDB:', error);
    throw error;
  }
};

const insertSampleData = async () => {
  try {
    console.log('📝 Inserting sample data...');
    
    // Clear existing data
    await Message.deleteMany({});
    await Conversation.deleteMany({});
    
    // Sample conversations and messages
    const sampleData = [
      {
        conversation: {
          wa_id: '1234567890',
          user_name: 'John Doe',
          user_number: '1234567890',
          last_message: 'Hello! This is a test message.',
          last_message_time: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          unread_count: 0
        },
        messages: [
          {
            wa_id: '1234567890',
            meta_msg_id: 'msg_1_001',
            from: '1234567890',
            to: 'business_number',
            message_body: 'Hello! This is a test message.',
            user_name: 'John Doe',
            user_number: '1234567890',
            timestamp: new Date(Date.now() - 5 * 60 * 1000),
            status: 'read'
          },
          {
            wa_id: '1234567890',
            meta_msg_id: 'msg_1_002',
            from: 'business_number',
            to: '1234567890',
            message_body: 'Hi John! Thanks for reaching out. How can I help you today?',
            user_name: 'John Doe',
            user_number: '1234567890',
            timestamp: new Date(Date.now() - 4 * 60 * 1000),
            status: 'delivered'
          },
          {
            wa_id: '1234567890',
            meta_msg_id: 'msg_1_003',
            from: '1234567890',
            to: 'business_number',
            message_body: "I'm interested in your products. Can you tell me more?",
            user_name: 'John Doe',
            user_number: '1234567890',
            timestamp: new Date(Date.now() - 2 * 60 * 1000),
            status: 'read'
          }
        ]
      },
      {
        conversation: {
          wa_id: '0987654321',
          user_name: 'Jane Smith',
          user_number: '0987654321',
          last_message: 'Thanks for the quick response!',
          last_message_time: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
          unread_count: 1
        },
        messages: [
          {
            wa_id: '0987654321',
            meta_msg_id: 'msg_2_001',
            from: '0987654321',
            to: 'business_number',
            message_body: 'Hi there! Do you have any promotions running?',
            user_name: 'Jane Smith',
            user_number: '0987654321',
            timestamp: new Date(Date.now() - 15 * 60 * 1000),
            status: 'read'
          },
          {
            wa_id: '0987654321',
            meta_msg_id: 'msg_2_002',
            from: 'business_number',
            to: '0987654321',
            message_body: 'Yes! We have a 20% discount on all items this week. Use code SAVE20.',
            user_name: 'Jane Smith',
            user_number: '0987654321',
            timestamp: new Date(Date.now() - 12 * 60 * 1000),
            status: 'delivered'
          },
          {
            wa_id: '0987654321',
            meta_msg_id: 'msg_2_003',
            from: '0987654321',
            to: 'business_number',
            message_body: 'Thanks for the quick response!',
            user_name: 'Jane Smith',
            user_number: '0987654321',
            timestamp: new Date(Date.now() - 10 * 60 * 1000),
            status: 'delivered'
          }
        ]
      },
      {
        conversation: {
          wa_id: '1111111111',
          user_name: 'Alice Johnson',
          user_number: '1111111111',
          last_message: 'Perfect! I will place my order now.',
          last_message_time: new Date(Date.now() - 1 * 60 * 1000), // 1 minute ago
          unread_count: 2
        },
        messages: [
          {
            wa_id: '1111111111',
            meta_msg_id: 'msg_3_001',
            from: '1111111111',
            to: 'business_number',
            message_body: 'Hello! I saw your products on Instagram.',
            user_name: 'Alice Johnson',
            user_number: '1111111111',
            timestamp: new Date(Date.now() - 8 * 60 * 1000),
            status: 'read'
          },
          {
            wa_id: '1111111111',
            meta_msg_id: 'msg_3_002',
            from: 'business_number',
            to: '1111111111',
            message_body: 'Hi Alice! Welcome! Which products caught your eye?',
            user_name: 'Alice Johnson',
            user_number: '1111111111',
            timestamp: new Date(Date.now() - 6 * 60 * 1000),
            status: 'read'
          },
          {
            wa_id: '1111111111',
            meta_msg_id: 'msg_3_003',
            from: '1111111111',
            to: 'business_number',
            message_body: 'I love the blue dress in your latest post!',
            user_name: 'Alice Johnson',
            user_number: '1111111111',
            timestamp: new Date(Date.now() - 3 * 60 * 1000),
            status: 'read'
          },
          {
            wa_id: '1111111111',
            meta_msg_id: 'msg_3_004',
            from: 'business_number',
            to: '1111111111',
            message_body: 'Great choice! That dress is available in sizes S, M, L, and XL. What size would you like?',
            user_name: 'Alice Johnson',
            user_number: '1111111111',
            timestamp: new Date(Date.now() - 2 * 60 * 1000),
            status: 'delivered'
          },
          {
            wa_id: '1111111111',
            meta_msg_id: 'msg_3_005',
            from: '1111111111',
            to: 'business_number',
            message_body: 'Perfect! I will place my order now.',
            user_name: 'Alice Johnson',
            user_number: '1111111111',
            timestamp: new Date(Date.now() - 1 * 60 * 1000),
            status: 'sent'
          }
        ]
      }
    ];
    
    // Insert conversations and messages
    for (const data of sampleData) {
      // Create conversation
      await Conversation.create(data.conversation);
      
      // Create messages
      await Message.insertMany(data.messages);
    }
    
    console.log('✅ Sample data inserted successfully');
    console.log(`   - ${sampleData.length} conversations created`);
    console.log(`   - ${sampleData.reduce((total, data) => total + data.messages.length, 0)} messages created`);
    
  } catch (error) {
    console.error('❌ Error inserting sample data:', error);
  }
};

const stopDatabase = async () => {
  if (mongod) {
    await mongod.stop();
    console.log('🛑 In-memory MongoDB stopped');
  }
};

module.exports = {
  startDatabase,
  stopDatabase,
  insertSampleData
};

// Handle process termination
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  await stopDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down...');
  await stopDatabase();
  process.exit(0);
});

