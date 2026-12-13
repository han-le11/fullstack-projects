import axios from 'axios'
const baseUrl = '/api/blogs' // The base URL for the backend API is set to '/api/blogs', the endpoint for blog-related operations.

let token = null

// set the authorization token for the logged-in user
const setToken = newToken => {
  token = `Bearer ${newToken}`
}

// fetch all blogs associated with the logged-in user from the backend API
const getAll = () => {
  const request = axios.get(baseUrl)
  return request.then(response => response.data)
}

// create a new blog associated with the logged-in user by sending a POST request to the backend API
const create = async newBlog => {
  const config = {
    headers: { Authorization: token },
  }
  const response = await axios.post(baseUrl, newBlog, config)
  return response.data
}

export default { getAll, create, setToken }