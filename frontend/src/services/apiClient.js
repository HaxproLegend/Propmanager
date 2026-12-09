const baseUrl = import.meta.env?.VITE_API_BASE_URL || '/api';

export async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const message = await response.text().catch(() => '');
    throw new Error(message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const apiConfig = { baseUrl, mode: import.meta.env?.VITE_DATA_MODE || 'demo' };
