import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import Blog from './Blog'
import BlogForm from './BlogForm'

const blog = {
  title: 'Testing React apps',
  author: 'Test Author',
  url: 'http://example.com',
  likes: 5,
  user: { username: 'tester', name: 'Test User' },
}

test('renders title and author, but not url or likes by default', () => {
  render(<Blog blog={blog} />)
  expect(screen.getByText('Testing React apps Test Author')).toBeVisible()
  expect(screen.queryByText('http://example.com')).toBeNull()
  expect(screen.queryByText(/likes/)).toBeNull()
})

test('shows url and likes after the show button is clicked', async () => {
  render(<Blog blog={blog} />)

  const user = userEvent.setup() // create a userEvent instance
  await user.click(screen.getByText('show')) // click the show button

  expect(screen.getByText('http://example.com')).toBeVisible()
  expect(screen.getByText('5 likes')).toBeVisible()
})

test('calls likeBlog twice when the like button is clicked twice', async () => {
  const likeBlog = vi.fn()  // create a mock function for likeBlog
  render(<Blog blog={blog} likeBlog={likeBlog} />)

  const user = userEvent.setup()
  await user.click(screen.getByText('show'))

  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)

  expect(likeBlog.mock.calls).toHaveLength(2)
})

test('calls createBlog with the right details when a blog is created', async () => {
  const createBlog = vi.fn()
  render(<BlogForm createBlog={createBlog} />)

  const user = userEvent.setup()
  await user.type(screen.getByLabelText('title'), 'Testing forms')
  await user.type(screen.getByLabelText('author'), 'Author X')
  await user.type(screen.getByLabelText('url'), 'http://testform.com')
  await user.click(screen.getByText('create'))

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Testing forms',
    author: 'Author X',
    url: 'http://testform.com',
  })
})