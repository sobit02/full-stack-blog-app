// Read the backend origin from Vite environment variables; local development is the fallback.
export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '')

// Build API URLs consistently instead of repeating hard-coded localhost strings in pages.
export function apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

// Parse JSON safely because some HTTP errors (for example a proxy 502) may return non-JSON text.
export async function readApiResponse(response) {
  const text = await response.text()
  let data = {}
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
  return data
}
