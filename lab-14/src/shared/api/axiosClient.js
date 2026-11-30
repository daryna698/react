import axios from 'axios'
import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

const instance = axios.create({
  baseURL: '/api',
  headers: {
    Accept: 'application/json',
  },
})

instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

instance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) {
      throw error
    }
    if (error.response) {
      const { status, data } = error.response
      const body = typeof data === 'object' && data !== null ? data : null
      const message = body?.message || `Помилка ${status}`
      throw new HttpError(status, message, body)
    }
    throw new HttpError(0, 'Сервер недоступний')
  },
)

export const axiosClient = {
  get(path, { signal } = {}) {
    return instance.get(path, { signal })
  },
  post(path, body, { signal } = {}) {
    return instance.post(path, body, { signal })
  },
}
