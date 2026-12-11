const { test, describe, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

describe('when there is initially one user in db', () => {
  beforeEach(async () => {
    await User.deleteMany({}) // Clear the users collection 
    const passwordHash = await bcrypt.hash('sekret', 10)
    await new User({ username: 'root', passwordHash }).save() // Create a new user
  })

  test('creation succeeds with a fresh username', async () => { 
    /* 201 returned, count +1, username in list */
    const usersAtStart = await helper.usersInDb()
    const newUser = {
      username: 'mluukkai',
      name: 'Matti Luukkainen',
      password: 'salainen',
    }
    const result = await api
      .post('/api/users')
      .send(newUser)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length + 1)
  })

  test('creation fails with 400 if username is taken', async () => {
    const usersAtStart = await helper.usersInDb() 
    const result = await api
      .post('/api/users')
      .send({ username: 'root', name: 'Superuser', password: 'salainen' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert(result.body.error.includes('expected `username` to be unique'))
    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails with 400 if username is missing', async () => {
    const usersAtStart = await helper.usersInDb()
    const result = await api
      .post('/api/users')
      .send({ name: 'Superuser', password: 'salainen' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert(result.body.error.includes('`username` is required'))
    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

  test('creation fails with 400 if username is shorter than 3 characters', async () => {
    const usersAtStart = await helper.usersInDb()
    const result = await api
      .post('/api/users')
      .send({ username: 'ab', name: 'Matti Luukkainen', password: 'salainen' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert(result.body.error.includes('username must be at least 3 characters long'))
    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })
  
  test('creation fails with 400 if password is missing', async () => {
    const usersAtStart = await helper.usersInDb()
    const result = await api
      .post('/api/users')
      .send({ username: 'mluukkai', name: 'Matti Luukkainen' })
      .expect(400)
      .expect('Content-Type', /application\/json/)

    assert(result.body.error.includes('Password must be at least 3 characters long'))
    const usersAtEnd = await helper.usersInDb()
    assert.strictEqual(usersAtEnd.length, usersAtStart.length)
  })

    //password shorter than 3 characters
    test('creation fails with 400 if password is shorter than 3 characters', async () => {
      const usersAtStart = await helper.usersInDb()
      const result = await api
        .post('/api/users')
        .send({ username: 'mluukkai', name: 'Matti Luukkainen', password: 'sa' })
        .expect(400)
        .expect('Content-Type', /application\/json/)

      assert(result.body.error.includes('Password must be at least 3 characters long'))
      const usersAtEnd = await helper.usersInDb()
      assert.strictEqual(usersAtEnd.length, usersAtStart.length)
    })
  })

  describe('when there are multiple users in db', () => {
    beforeEach(async () => {
      await User.deleteMany({}) // Clear the users collection 
      const passwordHash1 = await bcrypt.hash('sekret1', 10)
      const passwordHash2 = await bcrypt.hash('sekret2', 10)
      await new User({ username: 'user1', passwordHash: passwordHash1 }).save() // Create first user
      await new User({ username: 'user2', passwordHash: passwordHash2 }).save() // Create second user
    })

    test('creation fails with 400 if username is taken', async () => {
      const usersAtStart = await helper.usersInDb() 
      const result = await api
        .post('/api/users')
        .send({ username: 'user1', name: 'User One', password: 'salainen' })
        .expect(400)
        .expect('Content-Type', /application\/json/)
    
      assert(result.body.error.includes('expected `username` to be unique'))
      const usersAtEnd = await helper.usersInDb()
      assert.strictEqual(usersAtEnd.length, usersAtStart.length)
    })
  })

after(async () => {
  await mongoose.connection.close()
})