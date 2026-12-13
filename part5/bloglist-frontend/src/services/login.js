import axios from 'axios'
const baseUrl = '/api/login'

// Send the credentials to the backend; resolves to { token, username, name }
const login = async credentials => {
  const response = await axios.post(baseUrl, credentials)
  return response.data
}

export default { login }
