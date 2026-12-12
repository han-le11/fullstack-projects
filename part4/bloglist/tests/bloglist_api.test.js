const assert = require('node:assert')
const bcrypt = require('bcrypt')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const api = supertest(app)
let token 

const initialBlogs = [
  { title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 7 },
  { title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html', likes: 12 },
]

// Clear the database and insert user and 2 initial blog posts before each test
beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = new User({
    username: 'testuser',
    name: 'Test User',
    passwordHash
  })
  await user.save()
  await Blog.insertMany(initialBlogs.map (blog => ({ ...blog, user: user._id })))
  const loginResponse = await api.post('/api/login').send({ username: 'testuser', password: 'sekret' })
  token = loginResponse.body.token
}) 


describe('when there are initially some blog posts saved', () => {
  test('correct amount of blog posts are returned as json', async () => {
    await api
      .get('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect('Content-Type', /application\/json/)
      .expect((response) => {
        if (response.body.length !== 2) {
          throw new Error(`Expected 2 blog posts, but got ${response.body.length}`)
        }
      })
  })

  test('the unique identifier property of the blog posts is named id', async () => {
    const response = await api.get('/api/blogs')
    const blogPosts = response.body
    for (const post of blogPosts) {
      if (!post.id) {
        throw new Error(`Blog post missing id property: ${JSON.stringify(post)}`)
      }
    }
  })
})

describe('addition of a new blog post', () => {
  test('when a valid blog post is added, the number of blog posts increases by one', async () => {
    const newBlog = {
      title: 'Test Blog',
      author: 'Test Author',
      url: 'https://test-blog.com',
      likes: 5
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)
      .expect((response) => {
        if (!response.body.id) {
          throw new Error(`Response missing id property: ${JSON.stringify(response.body)}`)
        }
      })
      .expect((response) => {
        if (response.body.title !== newBlog.title || response.body.author !== newBlog.author || response.body.url !== newBlog.url || response.body.likes !== newBlog.likes) {
          throw new Error(`Response body does not match the sent blog post. Expected: ${JSON.stringify(newBlog)}, Received: ${JSON.stringify(response.body)}`)
        }
      })
    
      
    const response = await api.get('/api/blogs')
    const blogPosts = response.body
    if (blogPosts.length !== 3) {
      throw new Error(`Expected 3 blog posts after adding a new one, but got ${blogPosts.length}`)
    }
  })

  test('fails with status code 401 if token is not provided', async () => {
    const blogAtStart = await Blog.find({})

    const blogWithoutToken = {
      title: 'Blog Without Token',
      author: 'Author Without Token',
      url: 'https://blog-without-token.com',
      likes: 3
    }

    const response = await api
      .post('/api/blogs')
      .send(blogWithoutToken)
      .expect(401)
      .expect('Content-Type', /application\/json/)
      
    assert(response.body.error.includes('token missing'))
    const blogAtEnd = await Blog.find({})
    assert.strictEqual(blogAtEnd.length, blogAtStart.length, 'Expected the number of blog posts to remain the same when token is not provided')
  })

  test('if property likes is missing from the request, it defaults to 0', async () => {
    const newBlogWithoutLikes = {
      title: 'Blog Without Likes',
      author: 'Author Without Likes',
      url: 'https://blog-without-likes.com'
    }
    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlogWithoutLikes)

    assert.strictEqual(response.body.likes, 0, `Expected likes to default to 0, but got ${response.body.likes}`)
  })  

  test('if title is missing from the request, respond with status code 400', async () => {
    const newBlogWithoutTitle = {
      author: 'Author test',
      url: 'https://blog-without-title.com',
    }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlogWithoutTitle)
      .expect(400)
  })

  test('if url is missing from the request, respond with status code 400', async () => {
    const newBlogWithoutUrl = {
      title: 'Blog Without URL',
      author: 'Author Without URL',
    }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlogWithoutUrl)
      .expect(400)
  })

})

describe('deletion of a blog post', () => {
  test('succeeds with status code 204 if id is valid', async () => {
    const blogsAtStart = await api.get('/api/blogs')
    const blogToDelete = blogsAtStart.body[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = await api.get('/api/blogs')
    console.log('Blogs at end:', blogsAtEnd.body)
    assert.strictEqual(blogsAtEnd.body.length, blogsAtStart.body.length - 1, 'Expected the number of blog posts to decrease by one after deletion')
  })
})

describe('updating a blog post', () => {
  test('succeeds with status code 200 if id is valid', async () => {
    const blogsAtStart = await api.get('/api/blogs')
    const blogToUpdate = blogsAtStart.body[0]
    // Create a new object with the updated likes value
    const updatedBlogData = { ...blogToUpdate, likes: blogToUpdate.likes + 1 }

    await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send(updatedBlogData)
      .expect(200)

    const blogsAtEnd = await api.get('/api/blogs')
    const updatedBlog = blogsAtEnd.body.find(blog => blog.id === blogToUpdate.id)
    assert.strictEqual(updatedBlog.likes, blogToUpdate.likes + 1, 'Expected the likes of the updated blog post to increase by one')
  })
})

after(async () => {
  await mongoose.connection.close()
})