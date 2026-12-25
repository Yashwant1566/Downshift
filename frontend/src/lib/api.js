const configuredBase = import.meta.env.VITE_API_BASE?.trim() ?? "";
export const API_BASE = configuredBase.replace(/\/+$/, "");

/** @param {string} path */
export function apiUrl(path) {
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}
