import React from 'react';
import moment from 'moment';
import { BsCheck, BsCheckAll } from 'react-icons/bs';
import './MessageBubble.css';

function MessageBubble({ message, isOwn }) {
  const formatTime = (timestamp) => {
    return moment(timestamp).format('HH:mm');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent':
        return <BsCheck className="status-icon sent" />;
      case 'delivered':
        return <BsCheckAll className="status-icon delivered" />;
      case 'read':
        return <BsCheckAll className="status-icon read" />;
      default:
        return null;
    }
  };

  return (
    <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
      <div className="message-content">
        <p className="message-text">{message.message_body}</p>
        <div className="message-info">
          <span className="message-time">
            {formatTime(message.timestamp)}
          </span>
          {isOwn && (
            <span className="message-status">
              {getStatusIcon(message.status)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;

