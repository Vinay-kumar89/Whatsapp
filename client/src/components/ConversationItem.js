import React from 'react';
import moment from 'moment';
import './ConversationItem.css';

function ConversationItem({ conversation, isSelected, onClick }) {
  const formatTime = (timestamp) => {
    const now = moment();
    const messageTime = moment(timestamp);
    
    if (now.diff(messageTime, 'days') === 0) {
      return messageTime.format('HH:mm');
    } else if (now.diff(messageTime, 'days') === 1) {
      return 'Yesterday';
    } else if (now.diff(messageTime, 'days') < 7) {
      return messageTime.format('dddd');
    } else {
      return messageTime.format('MM/DD/YYYY');
    }
  };

  const truncateMessage = (message, maxLength = 40) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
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
    <div 
      className={`conversation-item ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="conversation-avatar">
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
      
      <div className="conversation-content">
        <div className="conversation-header">
          <h4 className="conversation-name">
            {conversation.user_name}
          </h4>
          <span className="conversation-time">
            {formatTime(conversation.last_message_time)}
          </span>
        </div>
        
        <div className="conversation-preview">
          <p className="last-message">
            {truncateMessage(conversation.last_message || 'No messages yet')}
          </p>
          {conversation.unread_count > 0 && (
            <div className="unread-badge">
              {conversation.unread_count > 99 ? '99+' : conversation.unread_count}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ConversationItem;

