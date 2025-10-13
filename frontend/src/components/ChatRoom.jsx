import { useState, useEffect, useRef } from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import UserList from './UserList';
import AdminPanel from './AdminPanel';
import socketService from '../utils/socketService';
import './ChatRoom.css';

const ChatRoom = ({ username, room, onLeave }) => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Connect to socket
    socketService.connect();

    // Join room
    socketService.joinRoom(username, room, (error) => {
      if (error) {
        alert(error);
        onLeave();
      }
    });

    // Listen for messages
    socketService.onMessage((message) => {
      setMessages(prev => {
        // Check if message already exists to prevent duplicates
        const messageExists = prev.some(existingMsg => existingMsg.id === message.id);
        if (messageExists) {
          return prev;
        }
        return [...prev, message];
      });
    });

    // Listen for previous messages (load when first joining)
    socketService.onPreviousMessages((previousMessages) => {
      setMessages(previousMessages); // Replace, don't append
    });

    // Listen for room data updates
    socketService.onRoomData(({ users }) => {
      setUsers(users);
    });

    // Listen for admin broadcasts
    socketService.onAdminBroadcast((message) => {
      setMessages(prev => [...prev, { ...message, isAdminBroadcast: true }]);
    });

    // Listen for private messages
    socketService.onPrivateMessage((message) => {
      setMessages(prev => [...prev, { ...message, isPrivate: true }]);
    });

    // Listen for typing indicators
    socketService.onUserTyping((username) => {
      setTypingUsers(prev => [...prev.filter(user => user !== username), username]);
      setTimeout(() => {
        setTypingUsers(prev => prev.filter(user => user !== username));
      }, 3000);
    });

    socketService.onUserStoppedTyping((username) => {
      setTypingUsers(prev => prev.filter(user => user !== username));
    });

    return () => {
      socketService.removeAllListeners();
      socketService.disconnect();
    };
  }, [username, room, onLeave]);

  const handleSendMessage = (message) => {
    socketService.sendMessage(message, (error) => {
      if (error) {
        alert(error);
      }
    });
  };

  const handleSendPrivateMessage = (targetUsername, message) => {
    socketService.sendPrivateMessage(targetUsername, message, (error) => {
      if (error) {
        alert(error);
      }
    });
  };

  const handleTyping = () => {
    socketService.startTyping();
  };

  const handleStopTyping = () => {
    socketService.stopTyping();
  };

  return (
    <div className="chat-room">
      <div className="chat-header">
        <div className="chat-info">
          <h2>💬 Room: {room}</h2>
          <p>Welcome, {username}!</p>
        </div>
        <div className="chat-actions">
          <button 
            className="admin-btn"
            onClick={() => setShowAdminPanel(!showAdminPanel)}
          >
            {showAdminPanel ? 'Hide Admin' : 'Admin Panel'}
          </button>
          <button className="leave-btn" onClick={onLeave}>
            Leave Room
          </button>
        </div>
      </div>

      {showAdminPanel && <AdminPanel />}

      <div className="chat-body">
        <div className="messages-section">
          <MessageList 
            messages={messages} 
            currentUsername={username}
            typingUsers={typingUsers}
          />
          <div ref={messagesEndRef} />
        </div>
        
        <UserList 
          users={users} 
          currentUsername={username}
          onPrivateMessage={handleSendPrivateMessage}
        />
      </div>

      <MessageInput 
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        onStopTyping={handleStopTyping}
      />
    </div>
  );
};

export default ChatRoom;
