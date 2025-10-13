import { useState } from 'react';
import './UserList.css';

const UserList = ({ users, currentUsername, onPrivateMessage }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [privateMessage, setPrivateMessage] = useState('');
  const [showPrivateInput, setShowPrivateInput] = useState(false);

  const handlePrivateMessageSubmit = (e) => {
    e.preventDefault();
    if (privateMessage.trim() && selectedUser) {
      onPrivateMessage(selectedUser, privateMessage.trim());
      setPrivateMessage('');
      setShowPrivateInput(false);
      setSelectedUser(null);
    }
  };

  const startPrivateMessage = (username) => {
    if (username !== currentUsername) {
      setSelectedUser(username);
      setShowPrivateInput(true);
    }
  };

  const cancelPrivateMessage = () => {
    setShowPrivateInput(false);
    setSelectedUser(null);
    setPrivateMessage('');
  };

  return (
    <div className="user-list-container">
      <div className="user-list-header">
        <h3>👥 Online Users ({users.length})</h3>
      </div>
      
      <div className="user-list">
        {users.map((user) => (
          <div 
            key={user.id} 
            className={`user-item ${user.username === currentUsername ? 'current-user' : ''}`}
          >
            <div className="user-info">
              <div className="user-avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="user-details">
                <span className="username">
                  {user.username}
                  {user.username === currentUsername && ' (You)'}
                </span>
                <div className="user-status">
                  <div className="status-indicator"></div>
                  Online
                </div>
              </div>
            </div>
            
            {user.username !== currentUsername && (
              <button
                className="private-message-btn"
                onClick={() => startPrivateMessage(user.username)}
                title={`Send private message to ${user.username}`}
              >
                💬
              </button>
            )}
          </div>
        ))}
        
        {users.length === 0 && (
          <div className="no-users">
            <p>No users online</p>
          </div>
        )}
      </div>

      {showPrivateInput && (
        <div className="private-message-modal">
          <div className="modal-overlay" onClick={cancelPrivateMessage}></div>
          <div className="modal-content">
            <div className="modal-header">
              <h4>💬 Private Message to {selectedUser}</h4>
              <button className="close-btn" onClick={cancelPrivateMessage}>×</button>
            </div>
            <form onSubmit={handlePrivateMessageSubmit} className="private-form">
              <textarea
                value={privateMessage}
                onChange={(e) => setPrivateMessage(e.target.value)}
                placeholder={`Type your private message to ${selectedUser}...`}
                className="private-input"
                autoFocus
                maxLength={500}
              />
              <div className="modal-actions">
                <button type="button" onClick={cancelPrivateMessage} className="cancel-btn">
                  Cancel
                </button>
                <button type="submit" disabled={!privateMessage.trim()} className="send-private-btn">
                  Send Private Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
