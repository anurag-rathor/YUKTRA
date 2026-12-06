import { apiRequest } from "./api";

export const applicationService = {
  apply: (projectId, message) =>
    apiRequest(`/projects/${encodeURIComponent(projectId)}/applications`, {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  listForProject: (projectId) =>
    apiRequest(`/projects/${encodeURIComponent(projectId)}/applications`),
  review: (applicationId, status) =>
    apiRequest(`/applications/${encodeURIComponent(applicationId)}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  listMine: () => apiRequest("/applications/my"),
};
