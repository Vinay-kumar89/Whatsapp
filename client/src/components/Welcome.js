import React from 'react';
import './Welcome.css';

function Welcome() {
  return (
    <div className="welcome-container">
      <div className="welcome-content">
        <div className="welcome-image">
          <svg width="320" height="280" viewBox="0 0 320 280" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="160" cy="140" r="100" fill="#00a884" opacity="0.1"/>
            <circle cx="160" cy="140" r="60" fill="#00a884" opacity="0.2"/>
            <circle cx="160" cy="140" r="30" fill="#00a884"/>
            <path d="M140 120 L180 140 L140 160" stroke="white" strokeWidth="3" fill="none"/>
          </svg>
        </div>
        <h1>WhatsApp Web</h1>
        <p className="welcome-subtitle">
          Send and receive messages without keeping your phone online.
        </p>
        <p className="welcome-description">
          Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
        </p>
        <div className="welcome-features">
          <div className="feature">
            <div className="feature-icon">🔒</div>
            <span>End-to-end encrypted</span>
          </div>
          <div className="feature">
            <div className="feature-icon">💬</div>
            <span>Real-time messaging</span>
          </div>
          <div className="feature">
            <div className="feature-icon">📱</div>
            <span>Mobile responsive</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Welcome;

