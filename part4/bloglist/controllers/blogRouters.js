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
  const { title, author, url, likes } = request.body
  await Blog.findByIdAndUpdate(request.params.id, { title, author, url, likes }, { new: true })
  response.status(200).end()
})

module.exports = blogsRouter