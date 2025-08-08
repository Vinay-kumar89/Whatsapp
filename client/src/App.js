import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import Welcome from './components/Welcome';
import './App.css';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '' 
  : 'http://localhost:5001';

function App() {
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(API_BASE_URL);
    setSocket(newSocket);

    // Fetch conversations on mount
    fetchConversations();

    // Socket event listeners
    newSocket.on('new_message', (message) => {
      // Update conversations list
      setConversations(prev => {
        const updated = prev.map(conv => {
          if (conv.wa_id === message.wa_id) {
            return {
              ...conv,
              last_message: message.message_body,
              last_message_time: message.timestamp,
              unread_count: selectedConversation?.wa_id === message.wa_id ? 0 : conv.unread_count + 1
            };
          }
          return conv;
        });

        // If it's a new conversation, add it
        const existingConv = prev.find(conv => conv.wa_id === message.wa_id);
        if (!existingConv) {
          updated.unshift({
            wa_id: message.wa_id,
            user_name: message.user_name,
            user_number: message.user_number,
            last_message: message.message_body,
            last_message_time: message.timestamp,
            unread_count: selectedConversation?.wa_id === message.wa_id ? 0 : 1
          });
        }

        return updated.sort((a, b) => new Date(b.last_message_time) - new Date(a.last_message_time));
      });

      // Update messages if it's for the current conversation
      if (selectedConversation && message.wa_id === selectedConversation.wa_id) {
        setMessages(prev => [...prev, message]);
      }
    });

    newSocket.on('message_status_update', ({ meta_msg_id, status }) => {
      setMessages(prev => 
        prev.map(msg => 
          msg.meta_msg_id === meta_msg_id 
            ? { ...msg, status } 
            : msg
        )
      );
    });

    return () => {
      newSocket.close();
    };
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/conversations`);
      const data = await response.json();
      setConversations(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setLoading(false);
    }
  };

  const fetchMessages = async (wa_id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/conversations/${wa_id}/messages`);
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleConversationSelect = (conversation) => {
    setSelectedConversation(conversation);
    fetchMessages(conversation.wa_id);
    
    // Mark conversation as read
    setConversations(prev => 
      prev.map(conv => 
        conv.wa_id === conversation.wa_id 
          ? { ...conv, unread_count: 0 }
          : conv
      )
    );

    // Join the conversation room for real-time updates
    if (socket) {
      socket.emit('join_conversation', conversation.wa_id);
    }
  };

  const sendMessage = async (messageData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const newMessage = await response.json();
      return newMessage;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar 
        conversations={conversations}
        selectedConversation={selectedConversation}
        onConversationSelect={handleConversationSelect}
      />
      {selectedConversation ? (
        <ChatWindow 
          conversation={selectedConversation}
          messages={messages}
          onSendMessage={sendMessage}
          socket={socket}
        />
      ) : (
        <Welcome />
      )}
    </div>
  );
}

export default App;
