const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');

const { 
  addUser, 
  removeUser, 
  getUser, 
  getUsersInRoom, 
  getTotalUsersOnline, 
  getAllRooms 
} = require('./utils/users');

const { 
  generateMessage, 
  addMessage, 
  getRecentMessagesForRoom,
  generateAdminMessage,
  getTotalMessageCount
} = require('./utils/messages');

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Basic route for server health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Server is running!', 
    timestamp: new Date().toISOString(),
    totalUsers: getTotalUsersOnline(),
    totalMessages: getTotalMessageCount(),
    rooms: getAllRooms()
  });
});

// Admin API to broadcast message to all rooms
app.post('/api/admin/broadcast', (req, res) => {
  const { message, adminKey } = req.body;
  
  // Simple admin authentication (in production, use proper auth)
  if (adminKey !== 'admin123') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message cannot be empty' });
  }

  // Send broadcast to all connected clients
  const adminMessage = generateAdminMessage(message, 'all');
  addMessage(adminMessage);
  
  io.emit('adminBroadcast', adminMessage);
  
  res.json({ 
    success: true, 
    message: 'Broadcast sent successfully',
    broadcastMessage: adminMessage
  });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`New connection: ${socket.id}`);

  // User joins a room
  socket.on('join', ({ username, room }, callback) => {
    const { error, user } = addUser({ id: socket.id, username, room });

    if (error) {
      return callback(error);
    }

    socket.join(user.room);

    // Send welcome message to user
    const welcomeMessage = generateMessage('Admin', `Welcome to room ${user.room}!`, user.room, true);
    addMessage(welcomeMessage);
    socket.emit('message', welcomeMessage);

    // Notify others about new user
    const joinMessage = generateMessage('Admin', `${user.username} has joined!`, user.room, true);
    addMessage(joinMessage);
    socket.broadcast.to(user.room).emit('message', joinMessage);

    // Send recent messages to the newly joined user
    const recentMessages = getRecentMessagesForRoom(user.room);
    socket.emit('previousMessages', recentMessages);

    // Update room data
    io.to(user.room).emit('roomData', {
      room: user.room,
      users: getUsersInRoom(user.room)
    });

    callback();
  });

  // User sends a message
  socket.on('sendMessage', (message, callback) => {
    const user = getUser(socket.id);

    if (!user) {
      return callback('User not found');
    }

    if (!message || message.trim() === '') {
      return callback('Message cannot be empty');
    }

    const messageObj = generateMessage(user.username, message, user.room);
    addMessage(messageObj);
    
    io.to(user.room).emit('message', messageObj);
    
    callback();
  });

  // User sends private message (bonus feature)
  socket.on('sendPrivateMessage', ({ targetUsername, message }, callback) => {
    const sender = getUser(socket.id);
    
    if (!sender) {
      return callback('Sender not found');
    }

    const target = getUsersInRoom(sender.room).find(user => user.username === targetUsername);
    
    if (!target) {
      return callback('Target user not found in this room');
    }

    if (!message || message.trim() === '') {
      return callback('Message cannot be empty');
    }

    const privateMessage = {
      ...generateMessage(sender.username, message, sender.room),
      isPrivate: true,
      targetUsername
    };

    // Send to both sender and target
    socket.emit('privateMessage', privateMessage);
    socket.to(target.id).emit('privateMessage', privateMessage);
    
    callback();
  });

  // Handle typing indicators
  socket.on('typing', () => {
    const user = getUser(socket.id);
    if (user) {
      socket.broadcast.to(user.room).emit('userTyping', user.username);
    }
  });

  socket.on('stopTyping', () => {
    const user = getUser(socket.id);
    if (user) {
      socket.broadcast.to(user.room).emit('userStoppedTyping', user.username);
    }
  });

  // User disconnects
  socket.on('disconnect', () => {
    const user = removeUser(socket.id);

    if (user) {
      const leaveMessage = generateMessage('Admin', `${user.username} has left!`, user.room, true);
      addMessage(leaveMessage);
      io.to(user.room).emit('message', leaveMessage);
      
      io.to(user.room).emit('roomData', {
        room: user.room,
        users: getUsersInRoom(user.room)
      });
    }

    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check available at http://localhost:${PORT}/api/health`);
});
