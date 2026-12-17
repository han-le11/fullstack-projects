import { useState } from 'react'

const Blog = ({ blog, likeBlog, removeBlog, canRemove }) => {
  const [visible, setVisible] = useState(false) // state to track whether the blog details are visible or not

  const blogStyle = {
    paddingTop: 10,
    paddingLeft: 2,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5,
  }

  const toggleVisibility = () => {
    setVisible(!visible) // toggle the visibility state
  }

  return (
    <div style={blogStyle} className='blog'>
      {blog.title} {blog.author}
      <button onClick={toggleVisibility}>
        {visible ? 'hide' : 'show'}
      </button>
      {visible && (
        <div>
          <p>{blog.url}</p>
          <p>
            {blog.likes} likes <button onClick={() => likeBlog(blog)}>like</button>
          </p>
          <p>created by {blog.user?.name ?? 'unknown'}</p>
          {canRemove && (
            <button onClick={() => removeBlog(blog)}>remove</button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog