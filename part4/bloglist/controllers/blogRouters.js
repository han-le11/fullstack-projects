const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

blogsRouter.get('/', async(request, response) => { 
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 }) // Populate the user field with username and name  
  response.json(blogs)
})

blogsRouter.post('/', async(request, response) => {
  const { title, author, url, likes } = request.body

  const user = await User.findOne({}) // any user for now; 4.19 changes this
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

blogsRouter.put('/:id', async (request, response) => {
  const updatedBlog = await Blog.findByIdAndUpdate(request.params.id, request.body, { returnDocument: 'after', runValidators: true })
  if (!updatedBlog) {
    return response.status(404).json({ error: 'Blog post not found' })
  }
  response.json(updatedBlog)
})

module.exports = blogsRouter