import { apiRequest } from "./api";

export const developerService = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value != null) query.set(key, value);
    });
    return apiRequest(`/developers${query.size ? `?${query}` : ""}`);
  },
  getById: (id) => apiRequest(`/developers/${encodeURIComponent(id)}`),
};
