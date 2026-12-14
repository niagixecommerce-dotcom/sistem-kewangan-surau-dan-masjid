import { handleLocalApi } from './localBackend';

const TOKEN_KEY = 'masjid_kewangan_token';

let detectedMode = null; // 'server' | 'local'
let modeDetectPromise = null;

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function getStorageMode() {
  return detectedMode || (window.location.protocol === 'file:' ? 'local' : 'server');
}

export async function detectStorageMode() {
  if (detectedMode) return detectedMode;
  if (window.location.protocol === 'file:') {
    detectedMode = 'local';
    return detectedMode;
  }
  if (!modeDetectPromise) {
    modeDetectPromise = (async () => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 1800);
        const res = await fetch('/api/health', { signal: controller.signal });
        clearTimeout(timer);
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.status === 'ok') {
            detectedMode = 'server';
            return detectedMode;
          }
        }
      } catch {
        // Server not running (e.g. GitHub Pages or static hosting)
      }
      detectedMode = 'local';
      return detectedMode;
    })();
  }
  return modeDetectPromise;
}

export async function apiRequest(path, options = {}) {
  const mode = await detectStorageMode();
  const method = (options.method || 'GET').toUpperCase();
  const token = getToken();

  if (mode === 'local') {
    try {
      return await handleLocalApi(path, method, options.body, token);
    } catch (err) {
      if (err.status === 401 && path !== '/api/auth/login') {
        setToken('');
      }
      throw err;
    }
  }

  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
    body:
      options.body && !(options.body instanceof FormData) && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || 'Ralat tidak dijangka dari pelayan.' };
  }

  if (!res.ok) {
    if (res.status === 401 && path !== '/api/auth/login') {
      setToken('');
    }
    throw new Error(data?.error || `Ralat pelayan (${res.status})`);
  }

  return data;
}

export const api = {
  get: (path) => apiRequest(path, { method: 'GET' }),
  post: (path, body) => apiRequest(path, { method: 'POST', body }),
  put: (path, body) => apiRequest(path, { method: 'PUT', body }),
  delete: (path) => apiRequest(path, { method: 'DELETE' }),
  upload: (path, formData) => apiRequest(path, { method: 'POST', body: formData }),
};
