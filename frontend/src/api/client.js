const TOKEN_STORAGE_KEY = 'stockpulse_auth';
const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.expiresAt && new Date(parsed.expiresAt) <= new Date()) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return null;
  }
}

export function setStoredAuth(auth) {
  if (!auth) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return;
  }
  localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(auth));
}

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

let unauthorizedHandler = null;
export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
}

async function request(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('json');
  const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => '');

  if (!response.ok) {
    if (response.status === 401 && unauthorizedHandler && !path.startsWith('/api/auth/')) {
      unauthorizedHandler();
    }

    let message = 'An unexpected error occurred.';
    if (payload && typeof payload === 'object') {
      if (payload.errors && typeof payload.errors === 'object') {
        const firstError = Object.values(payload.errors).flat()[0];
        message = firstError || payload.detail || payload.title || message;
      } else {
        message = payload.detail || payload.message || payload.title || message;
      }
    } else if (typeof payload === 'string' && payload.trim()) {
      message = payload;
    }

    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

function buildQueryString(params) {
  const search = new URLSearchParams();
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export const api = {
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    }),

  register: (username, password, fullName) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, fullName })
    }),

  getDashboardSummary: () => request('/api/dashboard/summary'),

  getCategories: () => request('/api/categories'),
  createCategory: (data) =>
    request('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id, data) =>
    request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id) =>
    request(`/api/categories/${id}`, { method: 'DELETE' }),

  getProducts: (params) => request(`/api/products${buildQueryString(params)}`),
  getProductById: (id) => request(`/api/products/${id}`),
  createProduct: (data) =>
    request('/api/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) =>
    request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) =>
    request(`/api/products/${id}`, { method: 'DELETE' }),

  addStock: (id, quantity, notes) =>
    request(`/api/products/${id}/stock-in`, {
      method: 'POST',
      body: JSON.stringify({ quantity, notes })
    }),
  removeStock: (id, quantity, notes) =>
    request(`/api/products/${id}/stock-out`, {
      method: 'POST',
      body: JSON.stringify({ quantity, notes })
    }),
  getProductTransactions: (id) => request(`/api/products/${id}/transactions`),
  getTransactions: (params) => request(`/api/transactions${buildQueryString(params)}`)
};
