// User management utilities
const users = [];

// Add user to room
const addUser = ({ id, username, room }) => {
  // Clean and validate data
  username = username.trim().toLowerCase();
  room = room.trim().toLowerCase();

  // Validate username and room
  if (!username || !room) {
    return { error: 'Username and room are required!' };
  }

  // Check for existing user in the same room
  const existingUser = users.find(user => 
    user.room === room && user.username === username
  );

  if (existingUser) {
    return { error: 'Username is taken in this room!' };
  }

  // Store user
  const user = { id, username, room };
  users.push(user);
  return { user };
};

// Remove user
const removeUser = (id) => {
  const index = users.findIndex(user => user.id === id);

  if (index !== -1) {
    return users.splice(index, 1)[0];
  }
};

// Get user by id
const getUser = (id) => {
  return users.find(user => user.id === id);
};

// Get users in room
const getUsersInRoom = (room) => {
  room = room.trim().toLowerCase();
  return users.filter(user => user.room === room);
};

// Get total users online
const getTotalUsersOnline = () => {
  return users.length;
};

// Get all rooms with user count
const getAllRooms = () => {
  const rooms = {};
  users.forEach(user => {
    if (rooms[user.room]) {
      rooms[user.room]++;
    } else {
      rooms[user.room] = 1;
    }
  });
  return rooms;
};

module.exports = {
  addUser,
  removeUser,
  getUser,
  getUsersInRoom,
  getTotalUsersOnline,
  getAllRooms
};
