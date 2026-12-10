// API helper for communicating with the Express backend.
// Uses VITE_API_URL if defined, otherwise defaults to http://localhost:5000.

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function checkBackendHealth(signal) {
  const response = await fetch(`${API_BASE_URL}/api/health`, { signal });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json();
}

export async function fetchItems(signal) {
  const response = await fetch(`${API_BASE_URL}/api/items`, { signal });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to load items (${response.status})`);
  }

  return data.items || [];
}

export async function fetchAllMatches(signal) {
  const response = await fetch(`${API_BASE_URL}/api/items/matches`, { signal });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to load matches (${response.status})`);
  }

  return data.matches || [];
}

export async function fetchItemMatches(itemId, signal) {
  const response = await fetch(`${API_BASE_URL}/api/items/${itemId}/matches`, {
    signal,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to load item matches (${response.status})`);
  }

  return data.matches || [];
}

export async function createItem(itemPayload) {
  const response = await fetch(`${API_BASE_URL}/api/items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(itemPayload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Failed to submit item (${response.status})`);
  }

  return {
    item: data.item,
    matches: data.matches || [],
  };
}
