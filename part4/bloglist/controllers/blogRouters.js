const jwt = require('jsonwebtoken')
const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

const getTokenFrom = request => {
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith('Bearer ')) {
    return authorization.replace('Bearer ', '')
  }
  return null
}

blogsRouter.get('/', async(request, response) => { 
  // Populate the user field with username and name
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })   
  response.json(blogs)
})

blogsRouter.post('/', async(request, response) => {
  const { title, author, url, likes } = request.body

  const token = getTokenFrom(request)
  const decodedToken = jwt.verify(token, process.env.SECRET)
  if (!decodedToken || !decodedToken.id) {
    return response.status(401).json({ error: 'token invalid' })
  }

  const user = await User.findById(decodedToken.id)
  if (!user) {
    return response.status(400).json({ error: 'No user found to associate with the blog post' })
  }
  const blog = new Blog({
    title,
    author,
    url,
    likes,
    user: user._id,
  })
  const savedBlog = await blog.save()
  user.blogs = user.blogs.concat(savedBlog._id) // Add the blog ID to the user's blogs array
  await user.save()
  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', async(request, response) => {
  await Blog.findByIdAndDelete(request.params.id)
  response.status(204).end()
})

// Update a blog post by ID
blogsRouter.put('/:id', async (request, response) => {
  const { title, author, url, likes } = request.body // Destructure the request body to get the updated fields
  const updatedBlog = await Blog.findByIdAndUpdate(
    request.params.id,  // Use the ID from the request parameters to find the blog post 
    { title, author, url, likes },
    { returnDocument: 'after', runValidators: true }
  )
  
  if (!updatedBlog) {
    return response.status(404).json({ error: 'Blog post not found' })
  }
  
  response.json(updatedBlog)
})

module.exports = blogsRouter