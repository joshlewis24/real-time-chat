import { useState } from 'react';
import './Login.css';

const Login = ({ onJoin }) => {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!username.trim()) {
      setError('Username is required!');
      return;
    }
    
    if (!room.trim()) {
      setError('Room number is required!');
      return;
    }

    setError('');
    onJoin(username.trim(), room.trim());
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>💬 Real-Time Chat</h1>
          <p>Join a chat room and start messaging!</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="form-input"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="room">Room Number</label>
            <input
              type="text"
              id="room"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Enter room number (e.g., room1)"
              className="form-input"
            />
          </div>
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <button type="submit" className="join-button">
            Join Chat Room
          </button>
        </form>
        
        <div className="login-footer">
          <p>💡 Tip: Use the same room number to chat with others!</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
