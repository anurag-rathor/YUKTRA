import { apiRequest } from "./api";

export const projectService = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value != null) query.set(key, value);
    });
    return apiRequest(`/projects${query.size ? `?${query}` : ""}`);
  },
  getById: (id) => apiRequest(`/projects/${encodeURIComponent(id)}`),
  create: (data) => apiRequest("/projects", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => apiRequest(`/projects/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(data) }),
};
