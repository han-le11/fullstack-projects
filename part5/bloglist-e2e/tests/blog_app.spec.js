const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog, likeBlog } = require('./helper')

describe('Blog app', () => {

  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: { name: 'Matti Luukkainen', username: 'mluukkai', password: 'salainen' }
    })
    await page.goto('http://localhost:5173')

  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })
  
  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await page.getByLabel('username').fill('mluukkai')
      await page.getByLabel('password').fill('salainen')
      await page.getByRole('button', { name: 'login' }).click()

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.getByLabel('username').fill('mluukkai')
      await page.getByLabel('password').fill('wrong')
      await page.getByRole('button', { name: 'login' }).click()

      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('invalid username or password')
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    // login before each test in this describe block
    beforeEach(async ({ page }) => {
      await loginWith(page, 'mluukkai', 'salainen')
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, 'E2E testing with Playwright', 'Test Author', 'http://example.com')

      await expect(page.getByText('a new blog E2E testing with Playwright created by Test Author')).toBeVisible()
      await expect(page.getByText('E2E testing with Playwright Test Author')).toBeVisible()
    })

    test('blogs are ordered by likes, most liked first', async ({ page }) => {
      await createBlog(page, 'First blog', 'Author A', 'http://a.com')
      await createBlog(page, 'Second blog', 'Author B', 'http://b.com')
      await createBlog(page, 'Third blog', 'Author C', 'http://c.com')

      await likeBlog(page, 'Third blog', 2)
      await likeBlog(page, 'Second blog', 1)

      await expect(page.locator('.blog')).toHaveText([
        /Third blog/,
        /Second blog/,
        /First blog/,
      ])
    })

    describe('a blog exists', () => {
        beforeEach(async ({ page }) => {
            await createBlog(page, 'Likeable blog', 'Test Author', 'http://example.com')
        })
        
        test('the blog can be liked', async ({ page }) => {
            const blog = page.getByText('Likeable blog Test Author') // 

            await blog.getByRole('button', { name: 'show' }).click()
            await expect(blog.getByText('0 likes')).toBeVisible()

            await blog.getByRole('button', { name: 'like' }).click()
            await expect(blog.getByText('1 likes')).toBeVisible()
        })

        test('the blog can be deleted by the user who created it', async ({page }) => {
            const blog = page.getByText('Likeable blog Test Author')
            await blog.getByRole('button', { name: 'show' }).click() // click `show` button

          // accept the window.confirm dialog when it appears
          page.once('dialog', async (dialog) => {   // listener
            expect(dialog.type()).toBe('confirm')   // check if the popup is a `confirm`
            expect(dialog.message()).toBe('Remove blog Likeable blog by Test Author?') // check the popup's text
            await dialog.accept()
          })
          await blog.getByRole('button', { name: 'remove' }).click()

          await expect(page.getByText('blog Likeable blog removed')).toBeVisible()
          await expect(page.getByText('Likeable blog Test Author')).not.toBeVisible()
        })

        test('only the creator of the blog sees the remove button', async ({ page, request }) => {
          // the creator sees the remove button
          const blog = page.getByText('Likeable blog Test Author')
          await blog.getByRole('button', { name: 'show' }).click()  // 
          await expect(blog.getByRole('button', { name: 'remove' })).toBeVisible()

          // create a second user
          await request.post('http://localhost:3003/api/users', {
            data: { name: 'Other User', username: 'other', password: 'secret' }
          })

          // switch users
          await page.getByRole('button', { name: 'logout' }).click()
          await loginWith(page, 'other', 'secret')
          await expect(page.getByText('Other User logged in')).toBeVisible()

          // the other user does not see the remove button, only the like button
          await blog.getByRole('button', { name: 'show' }).click()
          await expect(blog.getByRole('button', { name: 'like' })).toBeVisible()
          await expect(blog.getByRole('button', { name: 'remove' })).not.toBeVisible()
        })
    })
    
  })
})
