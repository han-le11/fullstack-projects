const express = require('express')
const mongoose = require('mongoose')
const config = require('./utils/config')
const logger = require('./utils/logger')
const middleware = require('./utils/middleware')
const blogsRouter = require('./controllers/blogRouters')
const loginRouter = require('./controllers/login')
const usersRouter = require('./controllers/userRouters')

const app = express()

logger.info('connecting to MongoDB')

mongoose
  .connect(config.MONGODB_URI, { family: 4 })
  .then(() => {
    logger.info('connected to MongoDB')
  })
  .catch((error) => {
    logger.error('error connecting to MongoDB:', error.message)
  })

app.use(express.json())
app.use(middleware.requestLogger)
app.use(middleware.tokenExtractor)

app.use('/api/blogs', blogsRouter)  // handle HTTP requests to /api/blogs
app.use('/api/users', usersRouter)  // handle HTTP requests to /api/users
app.use('/api/login', loginRouter)  // handle HTTP requests to /api/login
app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandler)

module.exports = app