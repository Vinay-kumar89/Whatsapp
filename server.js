const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const http = require('http');
const socketIo = require('socket.io');
const config = require('./config');

// Import routes
const messageRoutes = require('./routes/messages');
const webhookRoutes = require('./routes/webhook');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Add Socket.IO to request object for use in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Connect to MongoDB
const connectToDatabase = async () => {
  try {
    // In development, try to start in-memory MongoDB first
    if (config.NODE_ENV === 'development') {
      try {
        const { startDatabase } = require('./scripts/setup-dev-db');
        const uri = await startDatabase();
        console.log('✅ Using in-memory MongoDB for development');
        return;
      } catch (devDbError) {
        console.log('⚠️  Could not start in-memory MongoDB, trying configured URI...');
      }
    }
    
    // Connect to configured MongoDB URI
    await mongoose.connect(config.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.log('\n📝 To fix this, you can:');
    console.log('   1. Set up MongoDB Atlas: https://www.mongodb.com/atlas');
    console.log('   2. Install MongoDB locally: https://www.mongodb.com/try/download/community');
    console.log('   3. Update config.js with your MongoDB connection string');
    process.exit(1);
  }
};

connectToDatabase();

// Routes
app.use('/api', messageRoutes);
app.use('/api', webhookRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV
  });
});

// Serve static files from React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
  });
}

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle joining conversation rooms
  socket.on('join_conversation', (wa_id) => {
    socket.join(wa_id);
    console.log(`User ${socket.id} joined conversation ${wa_id}`);
  });

  // Handle leaving conversation rooms
  socket.on('leave_conversation', (wa_id) => {
    socket.leave(wa_id);
    console.log(`User ${socket.id} left conversation ${wa_id}`);
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    socket.to(data.wa_id).emit('user_typing', {
      user: data.user,
      wa_id: data.wa_id
    });
  });

  socket.on('stop_typing', (data) => {
    socket.to(data.wa_id).emit('user_stop_typing', {
      user: data.user,
      wa_id: data.wa_id
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = config.PORT;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
});
