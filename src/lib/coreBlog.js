const CORE_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.CORE_API_URL ||
  ''
).replace(/\/$/, '');

export function coreBlogEnabled() {
  return Boolean(CORE_URL);
}

export async function coreGet(path) {
  if (!CORE_URL) return null;
  try {
    const response = await fetch(`${CORE_URL}${path}`, {
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const json = await response.json();
    if (json && typeof json === 'object' && 'data' in json) return json.data;
    return json;
  } catch {
    return null;
  }
}
