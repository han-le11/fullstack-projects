// Helper functions for the blog app e2e tests
const { expect } = require('@playwright/test')

const loginWith = async (page, username, password) => {
  // page is the browser tab
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', { name: 'create new blog' }).click()
  await page.getByLabel('title').fill(title)
  await page.getByLabel('author').fill(author)
  await page.getByLabel('url').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
  // wait until the blog is rendered in the list before continuing
  await page.getByText(`${title} ${author}`).waitFor()
}

// sends likes by incrementing `blog.likes + 1` based on the current state
// arg `times` is how many times to like the blog named `title`
const likeBlog = async (page, title, times) => { 
  const blog = page.locator('.blog').filter({ hasText: title }) // find the blog box whose text includes `title` 
  
  // if `like` isn't visible, the helper clicks `show`
  if (!(await blog.getByRole('button', { name: 'like' }).isVisible())) {
    await blog.getByRole('button', { name: 'show' }).click()
  }

  const likes = blog.getByText(/\d+ likes/) // find the text showing the like count
  for (let i = 0; i < times; i++) {
    const before = Number((await likes.textContent()).split(' ')[0])
    await blog.getByRole('button', { name: 'like' }).click()
    // wait until the count updates before the next click
    await expect(likes).toHaveText(new RegExp(`^${before + 1} likes`))
  }
}

module.exports = { loginWith, createBlog, likeBlog }
