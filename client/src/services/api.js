const API = '/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const handleResponse = async (r) => {
  if (r.status === 401) {
    localStorage.removeItem('token');
    if (localStorage.getItem('user')) localStorage.removeItem('user');
    localStorage.setItem('sessionExpired', '1');
    window.location.href = '/login';
    throw new Error('SESSION_EXPIRED');
  }
  const text = await r.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(r.ok ? 'Respuesta inválida' : `Error ${r.status}`);
  }
};

const fetchWithRetry = async (url, options, retries = 2) => {
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url, options);
      return r;
    } catch (err) {
      if (i === retries) throw err;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
};

export const authApi = {
  login: async (email, password) => {
    const r = await fetchWithRetry(`${API}/auth/login`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(r);
  },
  register: async (email, password, name) => {
    const r = await fetchWithRetry(`${API}/auth/register`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ email, password, name }),
    });
    return handleResponse(r);
  },
};

export const recyclingApi = {
  register: async (material, peso_kg) => {
    const r = await fetchWithRetry(`${API}/recycling`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ material, peso_kg }),
    });
    return handleResponse(r);
  },
  getMyRecords: async () => {
    const r = await fetchWithRetry(`${API}/recycling`, { headers: getAuthHeaders() });
    return handleResponse(r);
  },
};

export const alertsApi = {
  getAlerts: async () => {
    const r = await fetchWithRetry(`${API}/alerts`, { headers: getAuthHeaders() });
    return handleResponse(r);
  },
};

export const analyticsApi = {
  getDaily: async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const r = await fetchWithRetry(`${API}/analytics/daily?${q}`, { headers: getAuthHeaders() });
    return handleResponse(r);
  },
  runEtl: async () => {
    const r = await fetchWithRetry(`${API}/etl/daily`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(r);
  },
};

export const logsApi = {
  getLogs: async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const r = await fetchWithRetry(`${API}/logs?${q}`, { headers: getAuthHeaders() });
    return handleResponse(r);
  },
  getStats: async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const r = await fetchWithRetry(`${API}/logs/stats?${q}`, { headers: getAuthHeaders() });
    return handleResponse(r);
  },
};
