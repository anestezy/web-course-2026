async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Сервер недоступен: проверьте, что Next.js запущен (npm run dev)');
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error(body && body.error ? body.error : 'Сервер вернул статус ' + response.status);
  }
  return body;
}

export const api = {
  getCategories: () => request('/api/categories'),
  createCategory: (payload) =>
    request('/api/categories', { method: 'POST', body: JSON.stringify(payload) }),

  getTransactions: (filters = {}) => {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') query.set(key, value);
    });
    const suffix = query.toString() ? '?' + query.toString() : '';
    return request('/api/transactions' + suffix);
  },
  getTransaction: (id) => request('/api/transactions/' + id),
  createTransaction: (payload) =>
    request('/api/transactions', { method: 'POST', body: JSON.stringify(payload) }),
  updateTransaction: (id, payload) =>
    request('/api/transactions/' + id, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTransaction: (id) =>
    request('/api/transactions/' + id, { method: 'DELETE' }),
};