import './MessageList.css';

const MessageList = ({ messages, currentUsername, typingUsers }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getMessageClass = (message) => {
    let classes = ['message'];
    
    if (message.isAdmin || message.username === 'Admin') {
      classes.push('admin-message');
    } else if (message.username === currentUsername) {
      classes.push('own-message');
    } else {
      classes.push('other-message');
    }
    
    if (message.isPrivate) {
      classes.push('private-message');
    }
    
    if (message.isAdminBroadcast) {
      classes.push('admin-broadcast');
    }
    
    return classes.join(' ');
  };

  return (
    <div className="messages-container">
      <div className="messages-list">
        {messages.map((message, index) => (
          <div key={message.id || `msg-${index}-${message.username}-${message.timestamp}`} className={getMessageClass(message)}>
            <div className="message-header">
              <span className="message-username">
                {message.isPrivate && message.username !== currentUsername && '🔒 '}
                {message.isPrivate && message.username === currentUsername && '🔒 To: ' + message.targetUsername}
                {!message.isPrivate && message.username}
                {message.isAdminBroadcast && ' 📢'}
              </span>
              <span className="message-time">{message.timestamp}</span>
            </div>
            <div className="message-content">
              {message.text}
            </div>
          </div>
        ))}
        
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            <div className="typing-users">
              {typingUsers.map((user, index) => (
                <span key={user}>
                  {user} is typing
                  {index < typingUsers.length - 1 && ', '}
                </span>
              ))}
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageList;
