import React, { useState } from 'react';
import { BsThreeDotsVertical, BsChatLeftText, BsSearch } from 'react-icons/bs';
import { IoMdArrowBack } from 'react-icons/io';
import ConversationItem from './ConversationItem';
import './Sidebar.css';

function Sidebar({ conversations, selectedConversation, onConversationSelect }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const filteredConversations = conversations.filter(conversation =>
    conversation.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conversation.user_number.includes(searchTerm)
  );

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-header-left">
          <div className="profile-picture">
            <img 
              src="https://via.placeholder.com/40/00a884/ffffff?text=WA" 
              alt="Profile" 
            />
          </div>
          <h3>WhatsApp</h3>
        </div>
        <div className="sidebar-header-right">
          <button 
            className="header-btn"
            onClick={() => setShowSearch(!showSearch)}
            title="Search"
          >
            <BsSearch />
          </button>
          <button className="header-btn" title="Menu">
            <BsChatLeftText />
          </button>
          <button className="header-btn" title="More options">
            <BsThreeDotsVertical />
          </button>
        </div>
      </div>

      {showSearch && (
        <div className="search-container">
          <div className="search-input-container">
            <button 
              className="search-back-btn"
              onClick={() => {
                setShowSearch(false);
                setSearchTerm('');
              }}
            >
              <IoMdArrowBack />
            </button>
            <input
              type="text"
              placeholder="Search or start new chat"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              autoFocus
            />
          </div>
        </div>
      )}

      <div className="conversations-list">
        {filteredConversations.length === 0 ? (
          <div className="no-conversations">
            <p>No conversations found</p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <ConversationItem
              key={conversation.wa_id}
              conversation={conversation}
              isSelected={selectedConversation?.wa_id === conversation.wa_id}
              onClick={() => onConversationSelect(conversation)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default Sidebar;

