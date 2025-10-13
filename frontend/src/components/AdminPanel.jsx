import { useState } from 'react';
import './AdminPanel.css';

const AdminPanel = () => {
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleBroadcast = async (e) => {
    e.preventDefault();
    
    if (!broadcastMessage.trim()) {
      setMessage('⚠️ Broadcast message cannot be empty!');
      return;
    }
    
    if (!adminKey.trim()) {
      setMessage('⚠️ Admin key is required!');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://localhost:5000/api/admin/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: broadcastMessage.trim(),
          adminKey: adminKey.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('✅ Broadcast sent successfully!');
        setBroadcastMessage('');
      } else {
        setMessage(`❌ Error: ${data.error}`);
      }
    } catch (error) {
      setMessage('❌ Failed to send broadcast. Server might be down.');
      console.error('Broadcast error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchServerStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/health');
      const data = await response.json();
      
      if (response.ok) {
        setMessage(`📊 Server Stats: ${data.totalUsers} users online, ${data.totalMessages} messages sent. Rooms: ${Object.keys(data.rooms).join(', ') || 'None'}`);
      } else {
        setMessage('❌ Failed to fetch server stats');
      }
    } catch (error) {
      setMessage('❌ Failed to connect to server');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <h3>🔧 Admin Panel</h3>
        <p>Broadcast messages to all users across all rooms</p>
      </div>

      <div className="admin-content">
        <div className="admin-section">
          <h4>📢 Broadcast Message</h4>
          <form onSubmit={handleBroadcast} className="broadcast-form">
            <div className="form-group">
              <label htmlFor="adminKey">Admin Key:</label>
              <input
                type="password"
                id="adminKey"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Enter admin key (hint: admin123)"
                className="admin-input"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="broadcastMessage">Broadcast Message:</label>
              <textarea
                id="broadcastMessage"
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Type your broadcast message here..."
                className="admin-textarea"
                maxLength={500}
                rows={3}
              />
              <span className="char-counter">{broadcastMessage.length}/500</span>
            </div>
            
            <button 
              type="submit" 
              className="broadcast-btn"
              disabled={isLoading || !broadcastMessage.trim() || !adminKey.trim()}
            >
              {isLoading ? '📤 Sending...' : '📢 Send Broadcast'}
            </button>
          </form>
        </div>

        <div className="admin-section">
          <h4>📊 Server Statistics</h4>
          <button 
            onClick={fetchServerStats}
            className="stats-btn"
            disabled={isLoading}
          >
            {isLoading ? '⏳ Loading...' : '📊 Refresh Stats'}
          </button>
        </div>

        {message && (
          <div className={`admin-message ${message.includes('✅') ? 'success' : message.includes('❌') || message.includes('⚠️') ? 'error' : 'info'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
