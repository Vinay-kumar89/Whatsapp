import React, { useState, useEffect, useRef } from 'react';
import { BsThreeDotsVertical, BsSearch, BsPaperclip, BsMicFill } from 'react-icons/bs';
import { MdSend } from 'react-icons/md';
import { IoMdArrowBack } from 'react-icons/io';
import MessageBubble from './MessageBubble';
import './ChatWindow.css';

function ChatWindow({ conversation, messages, onSendMessage, socket }) {
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (socket) {
      socket.on('user_typing', (data) => {
        if (data.wa_id === conversation.wa_id) {
          setShowTyping(true);
        }
      });

      socket.on('user_stop_typing', (data) => {
        if (data.wa_id === conversation.wa_id) {
          setShowTyping(false);
        }
      });

      return () => {
        socket.off('user_typing');
        socket.off('user_stop_typing');
      };
    }
  }, [socket, conversation.wa_id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      wa_id: conversation.wa_id,
      from: 'business_number',
      to: conversation.wa_id,
      message_body: newMessage.trim(),
      user_name: conversation.user_name,
      user_number: conversation.user_number
    };

    try {
      await onSendMessage(messageData);
      setNewMessage('');
      stopTyping();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    if (!isTyping) {
      setIsTyping(true);
      if (socket) {
        socket.emit('typing', {
          wa_id: conversation.wa_id,
          user: 'business'
        });
      }
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 1000);
  };

  const stopTyping = () => {
    if (isTyping) {
      setIsTyping(false);
      if (socket) {
        socket.emit('stop_typing', {
          wa_id: conversation.wa_id,
          user: 'business'
        });
      }
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-left">
          <button className="back-btn">
            <IoMdArrowBack />
          </button>
          <div className="contact-avatar">
            {conversation.profile_picture ? (
              <img 
                src={conversation.profile_picture} 
                alt={conversation.user_name}
              />
            ) : (
              <div className="avatar-placeholder">
                {getInitials(conversation.user_name)}
              </div>
            )}
          </div>
          <div className="contact-info">
            <h3>{conversation.user_name}</h3>
            <p>{conversation.user_number}</p>
          </div>
        </div>
        <div className="chat-header-right">
          <button className="header-btn" title="Search">
            <BsSearch />
          </button>
          <button className="header-btn" title="More options">
            <BsThreeDotsVertical />
          </button>
        </div>
      </div>

      <div className="messages-container">
        <div className="messages-list">
          {messages.map((message, index) => (
            <MessageBubble 
              key={message._id || index} 
              message={message}
              isOwn={message.from === 'business_number'}
            />
          ))}
          {showTyping && (
            <div className="typing-indicator">
              <div className="typing-bubble">
                <div className="typing-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="message-input-container">
        <form onSubmit={handleSendMessage} className="message-form">
          <button type="button" className="attach-btn" title="Attach">
            <BsPaperclip />
          </button>
          <div className="input-wrapper">
            <input
              type="text"
              value={newMessage}
              onChange={handleInputChange}
              placeholder="Type a message"
              className="message-input"
            />
          </div>
          {newMessage.trim() ? (
            <button type="submit" className="send-btn" title="Send">
              <MdSend />
            </button>
          ) : (
            <button type="button" className="mic-btn" title="Voice message">
              <BsMicFill />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default ChatWindow;

