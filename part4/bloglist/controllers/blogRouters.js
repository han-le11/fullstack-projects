const blogsRouter = require('express').Router()
const Blog = require('../models/blog')

blogsRouter.get('/', (request, response, next) => { 
  Blog.find({})  // Fetch all blog posts in Mongoose document format from the DB
    .then((blogs) => {
      response.json(blogs)
      // console.log('Fetched blogs:', blogs)  // Log the fetched blogs for debugging
    })
    .catch((error) => next(error))

  
})

blogsRouter.post('/', (request, response, next) => {
  const blog = new Blog(request.body)

  // Validate that the required fields (title and url) are present in the request body
  if (!blog.title || !blog.url) {
    return response.status(400).json({ error: 'title and url are required' })
  }

  blog
    .save()
    .then((savedBlog) => {
      response.status(201).json(savedBlog)
    })
    .catch((error) => next(error))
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