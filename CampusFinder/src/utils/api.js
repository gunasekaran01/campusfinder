const BASE = 'http://localhost:8000'

function getToken() {
  const stored = localStorage.getItem('campus_user')
  return stored ? JSON.parse(stored).access_token : null
}

function authHeaders() {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export const api = {
  // Items
  getItems: async (params = {}) => {
    const q = new URLSearchParams()
    if (params.type)     q.set('type', params.type)
    if (params.category) q.set('category', params.category)
    if (params.status)   q.set('status', params.status)
    if (params.search)   q.set('search', params.search)
    const res = await fetch(`${BASE}/items?${q}`, { headers: authHeaders() })
    return res.json()
  },

  createItem: async (item) => {
    const res = await fetch(`${BASE}/items`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(item),
    })
    return res.json()
  },

  updateItem: async (id, updates) => {
    const res = await fetch(`${BASE}/items/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(updates),
    })
    return res.json()
  },

  deleteItem: async (id) => {
    const res = await fetch(`${BASE}/items/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    })
    return res.json()
  },

  getStats: async () => {
    const res = await fetch(`${BASE}/stats`, { headers: authHeaders() })
    return res.json()
  },

  getMatches: async () => {
    const res = await fetch(`${BASE}/matches`, { headers: authHeaders() })
    return res.json()
  },

  getUsers: async () => {
    const res = await fetch(`${BASE}/users`, { headers: authHeaders() })
    return res.json()
  },
}
