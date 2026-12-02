// Load the full build.
const _ = require('lodash')

const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) return []
  return blogs.reduce((fav, blog) => (blog.likes > fav.likes ? blog : fav))
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) return {}
  const counts = _.countBy(blogs, 'author')
  const topAuthor = _.maxBy(Object.keys(counts), author => counts[author])
  return { author: topAuthor, blogs: counts[topAuthor] }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) return {}
  // Group blogs by author and calculate total likes for each author
  const blogsByAuthor = _.groupBy(blogs, 'author')
  const totalLikesByAuthor = _.map(blogsByAuthor, (authorBlogs, author) => ({
    author,
    likes: _.sumBy(authorBlogs, 'likes')
  }))
  const topAuthor = _.maxBy(totalLikesByAuthor, 'likes')
  return topAuthor
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes,
}

