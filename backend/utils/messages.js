// Message management utilities
const messages = [];
let messageCounter = 0;

// Generate message object
const generateMessage = (username, text, room, isAdmin = false) => {
  messageCounter++;
  return {
    id: `${Date.now()}-${messageCounter}`,
    username,
    text,
    room: room.trim().toLowerCase(),
    timestamp: new Date().toLocaleTimeString(),
    isAdmin
  };
};

// Add message to storage
const addMessage = (message) => {
  messages.push(message);
  return message;
};

// Get messages for a specific room
const getMessagesForRoom = (room) => {
  room = room.trim().toLowerCase();
  return messages.filter(message => message.room === room);
};

// Get recent messages for a room (last 50)
const getRecentMessagesForRoom = (room, limit = 50) => {
  const roomMessages = getMessagesForRoom(room);
  return roomMessages.slice(-limit);
};

// Generate admin message
const generateAdminMessage = (text, room = null) => {
  return generateMessage('Admin', text, room || 'all', true);
};

// Clear messages for a room (admin function)
const clearMessagesForRoom = (room) => {
  const roomToClean = room.trim().toLowerCase();
  const initialLength = messages.length;
  
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].room === roomToClean) {
      messages.splice(i, 1);
    }
  }
  
  return initialLength - messages.length; // Return number of messages deleted
};

// Get total message count
const getTotalMessageCount = () => {
  return messages.length;
};

module.exports = {
  generateMessage,
  addMessage,
  getMessagesForRoom,
  getRecentMessagesForRoom,
  generateAdminMessage,
  clearMessagesForRoom,
  getTotalMessageCount
};
