const router = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

// Endpoint to reset the database by deleting all blogs and users
router.post('/reset', async (request, response) => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  response.status(204).end()
})

module.exports = router