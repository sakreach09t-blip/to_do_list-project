const API_URL =
  window.TODO_API_URL || 'http://localhost:5000/api/tasks';

async function request(path = '', options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Could not reach the API. Check that the backend is running.');
  }

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.message || `Request failed (${response.status}).`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getTasks() {
  return request();
}

export function createTask(task) {
  return request('', { method: 'POST', body: JSON.stringify(task) });
}

export function updateTask(id, changes) {
  return request(`/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(changes),
  });
}

export function deleteTask(id) {
  return request(`/${encodeURIComponent(id)}`, { method: 'DELETE' });
}