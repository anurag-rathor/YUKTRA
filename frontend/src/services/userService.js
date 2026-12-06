import { apiRequest } from "./api";

export const userService = {
  getMe: () => apiRequest("/users/profile"),
  updateMe: (data) => apiRequest("/users/profile", { method: "PATCH", body: JSON.stringify(data) }),
};
