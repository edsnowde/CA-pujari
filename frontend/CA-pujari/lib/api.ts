import { auth } from './firebase'

const API_BASE_URL = 'http://localhost:8000/api/v1'

async function getAuthHeaders() {
  const user = auth.currentUser
  if (!user) {
    // auth.currentUser can be briefly null right after redirect/signup — wait a short window for it to initialize
    const start = Date.now()
    const timeout = 2000 // ms
    while (!auth.currentUser && Date.now() - start < timeout) {
      // small delay
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 100))
    }

    if (!auth.currentUser) {
      throw new Error('User not authenticated')
    }
  }
  const userFinal = auth.currentUser
  const token = await user.getIdToken()
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const headers = await getAuthHeaders()

  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`)
  }

  return response.json()
}

export const api = {
  auth: {
    me: () => apiRequest('/auth/me'),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    verify: () => apiRequest('/auth/verify'),
  },
  users: {
    getProfile: (uid: string) => apiRequest(`/users/${uid}`),
    updateProfile: (uid: string, data: any) => apiRequest(`/users/${uid}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  },
  courses: {
    getAll: () => apiRequest('/courses'),
    getById: (id: string) => apiRequest(`/courses/${id}`),
  },
  // Add more as needed
}