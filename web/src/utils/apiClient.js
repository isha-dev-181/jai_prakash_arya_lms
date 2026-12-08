import { API_BASE } from './apiBase';
import { getBrowserDeviceId } from './deviceId';

const BASE = API_BASE;

export async function authorizedFetch(path, opts = {}) {
  const url = path.startsWith('http') ? path : `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const token = localStorage.getItem('divyam_token') || null;

  // Only set Content-Type to json if body is NOT FormData
  const headers = { ...(opts.headers || {}) };
  headers['x-device-id'] = getBrowserDeviceId();
  if (!(opts.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['x-access-token'] = token;
  }

  const refreshToken = localStorage.getItem('divyam_refresh');
  if (refreshToken) headers['x-refresh-token'] = refreshToken;

  const res = await fetch(url, { ...opts, headers, credentials: 'include' });

  // If server returns refreshed tokens in headers, persist them for future calls
  const newAccess = res.headers.get('x-access-token');
  const newRefresh = res.headers.get('x-refresh-token');
  if (newAccess) localStorage.setItem('divyam_token', newAccess);
  if (newRefresh) localStorage.setItem('divyam_refresh', newRefresh);

  return res;
}

export default authorizedFetch;
