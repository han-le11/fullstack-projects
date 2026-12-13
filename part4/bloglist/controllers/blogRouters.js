const blogsRouter = require('express').Router()
const userExtractor = require('../utils/middleware').userExtractor
const Blog = require('../models/blog')
const User = require('../models/user')

blogsRouter.get('/', async(request, response) => { 
  // Populate the user field with username and name
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })   
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async(request, response) => {
  const { title, author, url, likes } = request.body
  const user = request.user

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

// A blog can be deleted only by the user who added it
blogsRouter.delete('/:id', userExtractor, async(request, response) => {
  const blog = await Blog.findById(request.params.id)
  if (!blog) {
    return response.status(404).json({ error: 'Blog post not found' })
  }

  if (!blog.user) {
    return response.status(400).json({ error: 'Blog post does not have an associated user' })
  }

  if (blog.user.toString() !== request.user._id.toString()) {
    return response.status(403).json({ error: 'You are not authorized to delete this blog post' })
  }

  await Blog.findByIdAndDelete(request.params.id)
  // Remove the deleted blog's id from the creator's blogs array
  await User.findByIdAndUpdate(request.user._id, { $pull: { blogs: blog._id } })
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