# WhatsApp Web Clone 📱💻

A full-stack WhatsApp Web-like chat interface that displays real-time conversations using webhook data. Built with React, Node.js, Socket.IO, and MongoDB.

## 🚀 Features

- **WhatsApp-like Interface**: Clean, responsive design that mimics WhatsApp Web
- **Real-time Messaging**: Live message updates using WebSocket (Socket.IO)
- **Conversation Management**: View all conversations grouped by user (wa_id)
- **Message Status Indicators**: Sent, delivered, and read status with visual indicators
- **Mobile Responsive**: Works seamlessly on desktop and mobile devices
- **Webhook Integration**: Processes WhatsApp Business API webhook payloads
- **MongoDB Integration**: Stores messages and conversations in MongoDB

## 📋 Requirements Met

✅ **Task 1: Webhook Payload Processor**
- Processes JSON payloads that simulate WhatsApp Business API webhooks
- Inserts new messages into MongoDB collection: `whatsapp.processed_messages`
- Updates message status (sent, delivered, read) using id or meta_msg_id field

✅ **Task 2: WhatsApp Web-Like Interface**
- Frontend UI similar to WhatsApp Web
- Shows all conversations grouped by user (wa_id)
- Displays message bubbles with date/time and status indicators
- Shows basic user info (name and number)
- Clean, responsive design that's easy to use on mobile and desktop

✅ **Task 3: Send Message (Demo)**
- "Send Message" input box like WhatsApp Web
- Messages appear in conversation UI on submit

✅ **Task 4: Deployment**
- Ready for deployment on Vercel, Render, Heroku, or other hosting providers
- Includes configuration files for multiple platforms

🌟 **Bonus: Real-Time Interface Using WebSocket**
- Real-time message updates using Socket.IO
- Automatic reflection of new messages and status updates
- Typing indicators
- No manual refresh required

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **Socket.IO** for real-time communication
- **CORS** enabled for cross-origin requests

### Frontend
- **React** (Create React App)
- **Socket.IO Client** for real-time updates
- **Axios** for HTTP requests
- **Moment.js** for date formatting
- **React Icons** for UI icons

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone and Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Database Setup

**Option A: MongoDB Atlas (Recommended)**
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string
4. Update `config.js` with your MongoDB URI

**Option B: Local MongoDB**
```bash
# Make sure MongoDB is running locally
mongod
```

### 3. Configuration

Update the MongoDB URI in `config.js`:
```javascript
module.exports = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI || 'your-mongodb-connection-string',
  NODE_ENV: process.env.NODE_ENV || 'development'
};
```

### 4. Sample Data (Optional)

Process sample webhook payloads to populate the database:
```bash
node scripts/payload-processor.js
```

### 5. Run the Application

**Development Mode:**
```bash
npm run dev
```
This runs both backend (port 5000) and frontend (port 3000) concurrently.

**Production Mode:**
```bash
npm run build
npm start
```

## 🔧 Usage

### Processing Webhook Payloads

The application includes a payload processor script that can handle:
- WhatsApp Business API webhook format
- Custom message arrays
- Individual message objects
- Status update payloads

Place your JSON files in the `sample-payloads` directory and run:
```bash
node scripts/payload-processor.js
```

### API Endpoints

- `GET /api/conversations` - Get all conversations
- `GET /api/conversations/:wa_id/messages` - Get messages for a conversation
- `POST /api/messages` - Send a new message
- `POST /api/webhook` - Webhook endpoint for receiving payloads
- `PATCH /api/messages/:meta_msg_id/status` - Update message status

### WebSocket Events

- `new_message` - New message received
- `message_status_update` - Message status changed
- `typing` / `stop_typing` - Typing indicators
- `join_conversation` / `leave_conversation` - Room management

## 🚀 Deployment

### Vercel
```bash
npm install -g vercel
vercel
```

### Heroku
```bash
git init
heroku create your-app-name
git add .
git commit -m "Initial commit"
git push heroku main
```

### Render
1. Connect your GitHub repository
2. Set build command: `npm install && cd client && npm install && npm run build`
3. Set start command: `npm start`

### Environment Variables
Set these environment variables in your hosting platform:
- `MONGODB_URI`: Your MongoDB connection string
- `NODE_ENV`: `production`

## 📱 Features in Detail

### Real-time Messaging
- Instant message delivery using WebSocket
- Live status updates (sent → delivered → read)
- Typing indicators
- Automatic conversation sorting by latest message

### WhatsApp-like UI
- Message bubbles with proper styling
- Time stamps and status indicators
- User avatars with initials fallback
- Conversation list with unread counts
- Search functionality
- Mobile-responsive design

### Message Status System
- **Sent** (single check): Message sent from sender
- **Delivered** (double check): Message delivered to recipient
- **Read** (blue double check): Message read by recipient

## 🔍 Project Structure

```
whatsapp/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js         # Main application
│   │   └── index.js       # Entry point
│   └── package.json
├── models/                 # MongoDB models
│   ├── Message.js
│   └── Conversation.js
├── routes/                 # Express routes
│   ├── messages.js
│   └── webhook.js
├── scripts/               # Utility scripts
│   └── payload-processor.js
├── sample-payloads/       # Sample webhook data
├── server.js              # Express server with Socket.IO
├── config.js              # Configuration
└── package.json
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- WhatsApp for the UI/UX inspiration
- Socket.IO for real-time communication
- MongoDB for flexible data storage
- React for the frontend framework

---

**Live Demo**: [Deploy your own version](https://vercel.com) | **Documentation**: [Full API Docs](docs/api.md)

Made with ❤️ for the WhatsApp Web challenge

