const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const SESSION_KEY = 'icon_session_id';
const LEGACY_SESSION_KEY = 'covera_session_id';
const TOKEN_KEY = 'icon_token';
const LEGACY_TOKEN_KEY = 'covera_token';

export function getSessionId() {
  if (typeof window === 'undefined') return '';
  let sessionId = window.localStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    const legacy = window.localStorage.getItem(LEGACY_SESSION_KEY);
    if (legacy) {
      sessionId = legacy;
      window.localStorage.setItem(SESSION_KEY, sessionId);
    } else {
      sessionId = `icn_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(SESSION_KEY, sessionId);
    }
  }
  return sessionId;
}

export function getStoredToken() {
  if (typeof window === 'undefined') return '';
  const current = window.localStorage.getItem(TOKEN_KEY);
  if (current) return current;
  const legacy = window.localStorage.getItem(LEGACY_TOKEN_KEY);
  if (legacy) {
    window.localStorage.setItem(TOKEN_KEY, legacy);
    return legacy;
  }
  return '';
}

export function setStoredToken(token) {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(LEGACY_TOKEN_KEY);
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, headers = {}, token, includeSession = true } = options;

  const finalHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  const authToken = token !== undefined ? token : getStoredToken();
  if (authToken) {
    finalHeaders.Authorization = `Bearer ${authToken}`;
  }

  if (includeSession && typeof window !== 'undefined') {
    const sid = getSessionId();
    if (sid) {
      finalHeaders['x-session-id'] = sid;
    }
  }

  const isPublicGet =
    method === 'GET' &&
    (endpoint.startsWith('/products') ||
      endpoint.startsWith('/collections') ||
      endpoint.startsWith('/storefront'));

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers: finalHeaders,
    body: body ? JSON.stringify(body) : undefined,
    cache: isPublicGet ? 'default' : 'no-store',
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from server.',
  }));

  if (!response.ok) {
    throw new Error(payload.message || `Request failed with status ${response.status}`);
  }

  return payload;
}

// Product endpoints
export const fetchProducts = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  return apiRequest(`/products${qs ? `?${qs}` : ''}`);
};

export const fetchProductBySlug = (slug) => apiRequest(`/products/${slug}`);

export const fetchSupportedDevices = (productType = 'case') =>
  apiRequest(`/products/devices${productType ? `?productType=${encodeURIComponent(productType)}` : ''}`);

export const fetchProductsBySlugs = (slugs = []) => {
  const clean = [...new Set((slugs || []).filter(Boolean))];
  if (clean.length === 0) return Promise.resolve({ success: true, data: [] });
  return apiRequest(`/products?slugs=${encodeURIComponent(clean.join(','))}`);
};

// Collection endpoints
export const fetchCollections = (featured = false) =>
  apiRequest(`/collections${featured ? '?featured=true' : ''}`);

export const fetchCollectionBySlug = (slug) => apiRequest(`/collections/${slug}`);

// Cart endpoints
export const fetchCart = () => apiRequest('/cart');

export const addCartItem = (productId, quantity = 1, options = {}) =>
  apiRequest('/cart/items', {
    method: 'POST',
    body: {
      productId,
      quantity,
      deviceModel: options.deviceModel || 'iPhone 16 Pro',
      colorName: options.colorName || '',
      purchaseOption: options.purchaseOption || 'Case Only',
    },
  });

export const updateCartItemQty = (productId, quantity, variant = {}) =>
  apiRequest(`/cart/items/${productId}`, {
    method: 'PATCH',
    body: {
      quantity,
      ...(variant.deviceModel && { deviceModel: variant.deviceModel }),
      ...(variant.colorName !== undefined && { colorName: variant.colorName }),
      ...(variant.purchaseOption && { purchaseOption: variant.purchaseOption }),
    },
  });

export const removeCartItemById = (productId, variant = {}) => {
  const qs = new URLSearchParams();
  if (variant.deviceModel) qs.set('deviceModel', variant.deviceModel);
  if (variant.colorName !== undefined) qs.set('colorName', variant.colorName);
  if (variant.purchaseOption) qs.set('purchaseOption', variant.purchaseOption);
  const query = qs.toString();
  return apiRequest(`/cart/items/${productId}${query ? `?${query}` : ''}`, {
    method: 'DELETE',
  });
};

export const clearRemoteCart = () => apiRequest('/cart', { method: 'DELETE' });

// Auth endpoints (unified Amazon/Flipkart-style + classic password fallback)
export const identifyUser = (identifier) =>
  apiRequest('/auth/identify', { method: 'POST', body: { identifier } });

export const requestOtp = (identifier) =>
  apiRequest('/auth/otp/request', { method: 'POST', body: { identifier } });

export const verifyOtp = (identifier, code) =>
  apiRequest('/auth/otp/verify', { method: 'POST', body: { identifier, code } });

export const completeOtpSignup = (payload) =>
  apiRequest('/auth/otp/complete', { method: 'POST', body: payload });

export const loginUser = (credentials) =>
  apiRequest('/auth/login', { method: 'POST', body: credentials });

export const registerUser = (data) =>
  apiRequest('/auth/register', { method: 'POST', body: data });

export const fetchCurrentUser = (token) =>
  apiRequest('/auth/me', { token });

// Saved delivery address endpoints (Amazon-style address book)
export const fetchAddresses = () => apiRequest('/auth/addresses');

export const createAddress = (data) =>
  apiRequest('/auth/addresses', { method: 'POST', body: data });

export const updateAddress = (id, data) =>
  apiRequest(`/auth/addresses/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: data,
  });

export const setDefaultAddress = (id) =>
  apiRequest(`/auth/addresses/${encodeURIComponent(id)}/default`, {
    method: 'PATCH',
  });

export const deleteAddress = (id) =>
  apiRequest(`/auth/addresses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

// Order endpoints
export const placeOrder = (orderData) =>
  apiRequest('/orders', { method: 'POST', body: orderData });

export const verifyOrderPayment = (orderNumber, phone = '') =>
  apiRequest(`/orders/${encodeURIComponent(orderNumber)}/verify-payment`, {
    method: 'POST',
    body: { phone },
  });

export const submitCancelRequest = (orderNumber, payload) =>
  apiRequest(`/orders/${encodeURIComponent(orderNumber)}/cancel-request`, {
    method: 'POST',
    body: payload,
  });

export const submitReturnRequest = (orderNumber, payload) =>
  apiRequest(`/orders/${encodeURIComponent(orderNumber)}/return-request`, {
    method: 'POST',
    body: payload,
  });

export const trackOrder = (orderNumber, phone = '') => {
  const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  return apiRequest(`/orders/track/${encodeURIComponent(orderNumber)}${qs}`);
};

export const trackOrdersByPhone = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  return apiRequest(`/orders/track-by-phone?phone=${encodeURIComponent(digits)}`);
};

export const fetchMyOrders = () => apiRequest('/orders/mine');

// Newsletter endpoint
export const subscribeNewsletter = (email) =>
  apiRequest('/newsletter', { method: 'POST', body: { email }, includeSession: false });

// Storefront config & live offer validation
export const fetchStorefrontConfig = () =>
  apiRequest('/storefront/config', { includeSession: false });

export const lookupPincode = (pin) =>
  apiRequest(`/storefront/pincode/${encodeURIComponent(pin)}`, { includeSession: false });

export const validateOfferCode = (code, subtotal) =>
  apiRequest('/storefront/offers/validate', {
    method: 'POST',
    body: { code, subtotal },
    includeSession: false,
  });

export const syncCustomerSession = (payload) =>
  apiRequest('/storefront/customer-session', {
    method: 'POST',
    body: payload,
  });

// Product reviews & community media
export const fetchProductReviews = (slug) =>
  apiRequest(`/products/${slug}/reviews`, { includeSession: false });

export const submitProductReview = (slug, data) =>
  apiRequest(`/products/${slug}/reviews`, {
    method: 'POST',
    body: data,
    includeSession: false,
  });

export const uploadReviewMediaFile = async (slug, file) => {
  const res = await fetch(`${API_BASE}/products/${encodeURIComponent(slug)}/reviews/media`, {
    method: 'POST',
    headers: {
      'Content-Type': file.type || (file.name?.toLowerCase().endsWith('.webp') ? 'image/webp' : 'application/octet-stream'),
    },
    body: file,
    cache: 'no-store',
  });
  const payload = await res.json().catch(() => ({
    success: false,
    message: 'Could not upload file. Please try again.',
  }));
  if (!res.ok) {
    throw new Error(payload.message || `Upload failed (${res.status})`);
  }
  return payload.data;
};
