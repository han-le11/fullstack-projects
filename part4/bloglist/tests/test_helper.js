// Test helper functions for the user tests
const User = require('../models/user')

// Get all users in the database and return them as JSON
const usersInDb = async () => {
  const users = await User.find({})
  return users.map(u => u.toJSON())
}

module.exports = { usersInDb }