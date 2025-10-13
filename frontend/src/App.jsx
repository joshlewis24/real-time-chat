import { useState } from 'react';
import Login from './components/Login';
import ChatRoom from './components/ChatRoom';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [room, setRoom] = useState('');

  const handleJoin = (username, roomName) => {
    setUser(username);
    setRoom(roomName);
  };

  const handleLeave = () => {
    setUser(null);
    setRoom('');
  };

  return (
    <div className="app">
      {!user ? (
        <Login onJoin={handleJoin} />
      ) : (
        <ChatRoom 
          username={user} 
          room={room} 
          onLeave={handleLeave} 
        />
      )}
    </div>
  );
}

export default App;
