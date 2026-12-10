const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    let message = 'Something went wrong. Please try again.';
    try {
      const body = await response.json();
      message = body.detail || body.message || body.error || message;
    } catch { /* A friendly fallback is enough for non-JSON errors. */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

export const authApi = {
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const tripApi = {
  list: () => request('/trips'),
  create: (trip) => request('/trips', { method: 'POST', body: JSON.stringify(trip) }),
  remove: (id) => request(`/trips/${id}`, { method: 'DELETE' }),
  insights: (id) => request(`/trips/${id}/insights`),
  ask: (id, question) => request(`/trips/${id}/questions`, { method: 'POST', body: JSON.stringify({ question }) }),
};
