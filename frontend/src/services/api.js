import axios from 'axios'

// Same-origin '/api' (Vite proxy in dev, Vercel rewrite in prod) keeps the
// httpOnly auth cookie first-party, so no token ever touches localStorage.
const api = axios.create({ baseURL: '/api', withCredentials: true, timeout: 15000 })

function readCookie(name) {
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'))
  return m ? decodeURIComponent(m[1]) : null
}

api.interceptors.request.use((config) => {
  if (!['get', 'head', 'options'].includes((config.method || 'get').toLowerCase())) {
    const csrf = readCookie('csrf_access_token')
    if (csrf) config.headers['X-CSRF-TOKEN'] = csrf
  }
  return config
})

export function errorMessage(err) {
  if (err.response?.data?.error) return err.response.data.error
  if (err.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.'
  if (!err.response) return 'Cannot reach the server. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}

export default api
