import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import blogService from './services/blogService'
import loginService from './services/login'
import Notification from './components/Notification'
import Togglable from './components/Togglable'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const blogFormRef = useRef() // reference to the Togglable component for creating a new blog

  // fetch all blogs associated with the logged-in user
  useEffect(() => {
    blogService.getAll().then(blogs =>
      setBlogs( blogs )
    )
  }, [])

  // load the logged-in user from localStorage
  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      // On success the backend returns { token, username, name }
      const user = await loginService.login({ username, password })
      window.localStorage.setItem(
        'loggedBlogappUser', JSON.stringify(user)
      )
      setUser(user)
      blogService.setToken(user.token)
      setUsername('')
      setPassword('')
    } catch (exception) {
      notify(exception?.response?.data?.error ?? 'wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
    notify('logged out', 'success')
  }

  // function to handle adding a new blog
  const addBlog = async (Blog) => {
    try {
      const returnedBlog = await blogService.create(Blog)
      blogFormRef.current.toggleVisibility() // hide the form after a successful blog is created
      setBlogs(blogs.concat({
        ...returnedBlog,
        user: { id: returnedBlog.user, username: user.username, name: user.name },
      }))
      notify(`a new blog ${returnedBlog.title} created by ${returnedBlog.author}`, 'success')
      return true // blog creation was successful
    } catch (exception) {
      notify(exception.response?.data?.error ?? 'creating blog failed', 'error')
      return false // blog creation failed
    }
  }

  // function to handle liking a blog
  const likeBlog = async (blog) => {
    try {
      const returnedBlog = await blogService.update(blog.id, {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        likes: blog.likes + 1,  // increment the likes count by 1
        user: blog.user?.id,
      })
      // PUT response has user as a plain id, so keep the populated user from local state
      setBlogs(blogs.map(b =>
        b.id === blog.id ? { ...returnedBlog, user: blog.user } : b
      ))
    } catch (exception) {
      notify(exception.response?.data?.error ?? 'liking blog failed', 'error')
    }
  }

  // function to handle deleting a blog
  const removeBlog = async (blog) => {
    if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      return
    }
    try {
      await blogService.remove(blog.id)
      setBlogs(blogs.filter(b => b.id !== blog.id))
      notify(`blog ${blog.title} removed`, 'success')
    } catch (exception) {
      notify(exception.response?.data?.error ?? 'removing blog failed', 'error')
    }
  }

  // Not logged in: show only the login form
  if (user === null) {
    return (
      <div>
        <h2>log in to application</h2>
        <Notification notification={notification} />
        <form onSubmit={handleLogin}>
          <div>
            <label>
              username
              <input
                type="text"
                value={username}
                onChange={({ target }) => setUsername(target.value)}
              />
            </label>
          </div>
          <div>
            <label>
              password
              <input
                type="password"
                value={password}
                onChange={({ target }) => setPassword(target.value)}
              />
            </label>
          </div>
          <button type="submit">login</button>
        </form>
      </div>
    )
  }

  // Logged in: show the user's name and the blogs
  return (
    <div>
      <h2>blogs</h2>
      <Notification notification={notification} />
      <p>
        {user.name} logged in
        <button onClick={handleLogout}>logout</button>
      </p>
      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={addBlog} />
      </Togglable>

      {[...blogs]
        .sort((a, b) => b.likes - a.likes)
        .map(blog =>
          <Blog
            key={blog.id}
            blog={blog}
            likeBlog={likeBlog}
            removeBlog={removeBlog}
            canRemove={blog.user?.username === user?.username} // only the blog's creator can remove it
          />
        )}
    </div>
  )
}

export default App
