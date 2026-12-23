const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const ADMIN_TOKEN_KEY = 'icon_adm_tk';
const LEGACY_ADMIN_TOKEN_KEY = 'cvr_adm_tk';

export function getAdminToken() {
  if (typeof window === 'undefined') return '';
  const current =
    window.sessionStorage.getItem(ADMIN_TOKEN_KEY) ||
    window.localStorage.getItem(ADMIN_TOKEN_KEY);
  if (current) return current;
  const legacy =
    window.sessionStorage.getItem(LEGACY_ADMIN_TOKEN_KEY) ||
    window.localStorage.getItem(LEGACY_ADMIN_TOKEN_KEY);
  if (legacy) {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, legacy);
    return legacy;
  }
  return '';
}

export function setAdminToken(token, remember = true) {
  if (typeof window === 'undefined') return;
  if (!token) {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.sessionStorage.removeItem(LEGACY_ADMIN_TOKEN_KEY);
    window.localStorage.removeItem(LEGACY_ADMIN_TOKEN_KEY);
    return;
  }
  if (remember) {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  } else {
    window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export async function adminFetch(endpoint, options = {}) {
  const { method = 'GET', body, token } = options;
  const authToken = token !== undefined ? token : getAdminToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(authToken && { Authorization: `Bearer ${authToken}` }),
  };

  const res = await fetch(`${API_BASE}/admin${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });

  const payload = await res.json().catch(() => ({
    success: false,
    message: 'Unexpected server response.',
  }));

  if (!res.ok) {
    const err = new Error(payload.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return payload;
}

export async function uploadAdminImage(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const res = await adminFetch('/upload', {
    method: 'POST',
    body: { dataUrl, filename: file.name },
  });
  return res.data.url;
}

export async function uploadAdminVideo(file) {
  const authToken = getAdminToken();
  const res = await fetch(`${API_BASE}/admin/upload-video`, {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'video/mp4',
      'x-file-name': encodeURIComponent(file.name || 'reel.mp4'),
      ...(authToken && { Authorization: `Bearer ${authToken}` }),
    },
    body: file,
    cache: 'no-store',
  });

  const payload = await res.json().catch(() => ({
    success: false,
    message: 'Unexpected server response.',
  }));

  if (!res.ok) {
    const err = new Error(payload.message || `Video upload failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return payload.data.url;
}
