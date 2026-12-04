const blogsRouter = require('express').Router()
const Blog = require('../models/blog')

blogsRouter.get('/', async(request, response) => { 
  const blogs = await Blog.find({})
  response.json(blogs)
})

blogsRouter.post('/', async(request, response) => {
  const blog = new Blog(request.body)

  // Validate that the required fields (title and url) are present in the request body
  if (!blog.title || !blog.url) {
    return response.status(400).json({ error: 'title and url are required' })
  }

  const savedBlog = await blog.save()
  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', async(request, response) => {
  await Blog.findByIdAndDelete(request.params.id)
  response.status(204).end()
})

blogsRouter.put('/:id', async (request, response) => {
  const updatedBlog = await Blog.findByIdAndUpdate(request.params.id, request.body, { eturnDocument: 'after', runValidators: true })
  if (!updatedBlog) {
    return response.status(404).json({ error: 'Blog post not found' })
  }
  response.json(updatedBlog)
})

module.exports = blogsRouter