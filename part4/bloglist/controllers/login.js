const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const loginRouter = require('express').Router()
const User = require('../models/user')

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body

  const user = await User.findOne({ username })
  const passwordCorrect = user === null
    ? false
    : await bcrypt.compare(password, user.passwordHash) // hashes the password from the request and compares it with the stored hash

  if (!(user && passwordCorrect)) {
    return response.status(401).json({
      error: 'invalid username or password'
    })
  }

  // Create a token payload with the user's username and id
  const userForToken = {
    username: user.username,
    id: user._id,
  }

  // Sign the token with the secret key from environment variables
  const token = jwt.sign(userForToken, process.env.SECRET)
  
  // Send the token, username, and name back to the client in the response
  response
    .status(200)
    .send({ token, username: user.username, name: user.name })
})

module.exports = loginRouter