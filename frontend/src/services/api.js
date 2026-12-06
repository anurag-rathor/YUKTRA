const configuredApiUrl =
  import.meta.env.VITE_API_URL ||
  `http://${window.location.hostname}:5000/api/v1`;
const normalizedApiUrl = configuredApiUrl.replace(/\/+$/, "");
const API_URL = normalizedApiUrl.endsWith("/api/v1")
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api/v1`;

let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export class ApiError extends Error {
  constructor(message, status = 0, code, errors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

async function parseResponse(response) {
  if (response.status === 204) return { success: true, data: null };
  const text = await response.text();
  if (!text) return { success: true, data: null };
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError("The server returned an invalid response.", response.status);
  }
}

export async function apiRequest(path, options = {}) {
  const method = options.method || "GET";
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && options.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      method,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError("Unable to reach the server. Check that the backend is running.", 0);
  }

  if (response.status === 401 && options._retry !== true && !path.startsWith("/auth/")) {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const refreshed = await fetch(`${API_URL}/auth/refresh`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          });
          if (!refreshed.ok) return null;
          const payload = await parseResponse(refreshed);
          const nextToken = payload.data?.accessToken || payload.accessToken || null;
          setAccessToken(nextToken);
          return nextToken;
        } catch {
          return null;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    const token = await refreshPromise;
    if (token) return apiRequest(path, { ...options, _retry: true });
  }

  const payload = await parseResponse(response);
  if (!response.ok || payload.success === false) {
    throw new ApiError(
      payload.message || "The request could not be completed.",
      response.status,
      payload.code,
      payload.errors || []
    );
  }
  return payload;
}
