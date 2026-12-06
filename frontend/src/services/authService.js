import { apiRequest } from "./api";

export const authService = {
  register: (data) => apiRequest("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  login: (data) => apiRequest("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  refresh: () => apiRequest("/auth/refresh", { method: "POST", body: "{}" }),
  logout: () => apiRequest("/auth/logout", { method: "POST", body: "{}" }),
};
