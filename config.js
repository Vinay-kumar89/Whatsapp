module.exports = {
  PORT: process.env.PORT || 5001,
  // MongoDB connection string - will use in-memory DB in development
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/whatsapp',
  NODE_ENV: process.env.NODE_ENV || 'development'
};
