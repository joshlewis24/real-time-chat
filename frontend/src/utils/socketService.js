import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

class SocketService {
  socket = null;

  connect() {
    this.socket = io(SOCKET_URL);
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Join a room
  joinRoom(username, room, callback) {
    if (this.socket) {
      this.socket.emit('join', { username, room }, callback);
    }
  }

  // Send a message
  sendMessage(message, callback) {
    if (this.socket) {
      this.socket.emit('sendMessage', message, callback);
    }
  }

  // Send private message
  sendPrivateMessage(targetUsername, message, callback) {
    if (this.socket) {
      this.socket.emit('sendPrivateMessage', { targetUsername, message }, callback);
    }
  }

  // Typing indicators
  startTyping() {
    if (this.socket) {
      this.socket.emit('typing');
    }
  }

  stopTyping() {
    if (this.socket) {
      this.socket.emit('stopTyping');
    }
  }

  // Event listeners
  onMessage(callback) {
    if (this.socket) {
      this.socket.on('message', callback);
    }
  }

  onPreviousMessages(callback) {
    if (this.socket) {
      this.socket.on('previousMessages', callback);
    }
  }

  onRoomData(callback) {
    if (this.socket) {
      this.socket.on('roomData', callback);
    }
  }

  onPrivateMessage(callback) {
    if (this.socket) {
      this.socket.on('privateMessage', callback);
    }
  }

  onAdminBroadcast(callback) {
    if (this.socket) {
      this.socket.on('adminBroadcast', callback);
    }
  }

  onUserTyping(callback) {
    if (this.socket) {
      this.socket.on('userTyping', callback);
    }
  }

  onUserStoppedTyping(callback) {
    if (this.socket) {
      this.socket.on('userStoppedTyping', callback);
    }
  }

  // Remove all listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }
}

const socketService = new SocketService();
export default socketService;
