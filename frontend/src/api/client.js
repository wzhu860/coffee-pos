const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  const payload = await response.json();
  return payload.data;
}

export function getDashboardStats() {
  return request('/dashboard/stats');
}

export function getMenuItems(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.category) searchParams.set('category', params.category);
  if (params.search) searchParams.set('search', params.search);
  return request(`/menu${searchParams.toString() ? `?${searchParams.toString()}` : ''}`);
}

export function getAddOnCatalog() {
  return request('/add-ons');
}

export function createAddOn(payload) {
  return request('/add-ons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAddOn(addOnId, payload) {
  return request(`/add-ons/${addOnId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAddOn(addOnId) {
  return request(`/add-ons/${addOnId}`, {
    method: 'DELETE',
  });
}

export function getAddOnRules() {
  return request('/add-on-rules');
}

export function updateAddOnRules(payload) {
  return request('/add-on-rules', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function createMenuItem(payload) {
  return request('/menu', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateMenuItem(itemId, payload) {
  return request(`/menu/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteMenuItem(itemId) {
  return request(`/menu/${itemId}`, {
    method: 'DELETE',
  });
}

export function getOrderHistory(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.date) searchParams.set('date', params.date);
  if (params.status) searchParams.set('status', params.status);
  if (params.cashier) searchParams.set('cashier', params.cashier);
  if (params.payment) searchParams.set('payment', params.payment);
  if (params.search) searchParams.set('search', params.search);
  return request(`/orders${searchParams.toString() ? `?${searchParams.toString()}` : ''}`);
}

export function getOrderById(orderId) {
  return request(`/orders/${orderId}`);
}

export function getDailyReport(date) {
  return request(`/reports/daily${date ? `?date=${encodeURIComponent(date)}` : ''}`);
}

export async function downloadDailyReportPdf(date) {
  const response = await fetch(
    `${apiBaseUrl}/reports/daily/pdf${date ? `?date=${encodeURIComponent(date)}` : ''}`,
    {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  return response.blob();
}

export function getUsers() {
  return request('/users');
}

export function login(payload) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logout() {
  return request('/auth/logout', {
    method: 'POST',
  });
}

export function getCurrentUser() {
  return request('/auth/me');
}

async function readErrorMessage(response) {
  const fallbackMessage = `Request failed: ${response.status}`;
  const responseText = await response.text();
  if (!responseText) {
    return fallbackMessage;
  }

  try {
    const errorPayload = JSON.parse(responseText);
    return errorPayload?.message ?? fallbackMessage;
  } catch {
    return fallbackMessage;
  }
}

export function createUser(payload) {
  return request('/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateUser(userId, payload) {
  return request(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function getCompanyProfile() {
  return request('/company-profile');
}

export function updateCompanyProfile(payload) {
  return request('/company-profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteUser(userId) {
  return request(`/users/${userId}`, {
    method: 'DELETE',
  });
}

export function createOrder(payload) {
  return request('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateOrder(orderId, payload) {
  return request(`/orders/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function getPrinters() {
  return request('/print/printers');
}

export function printTestReceipt(payload) {
  return request('/print/test-receipt', {
    method: 'POST',
    body: JSON.stringify(payload ?? {}),
  });
}

export function openCashDrawer(payload) {
  return request('/print/cash-drawer', {
    method: 'POST',
    body: JSON.stringify(payload ?? {}),
  });
}

export function printOrderReceipt(orderId, payload) {
  return request(`/print/orders/${orderId}/receipt`, {
    method: 'POST',
    body: JSON.stringify(payload ?? {}),
  });
}
