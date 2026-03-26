// import axios from "axios";
// import Cookies from "js-cookie";

// const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
// const PYTHON_URL =
//   process.env.NEXT_PUBLIC_PYTHON_URL || "http://localhost:8000";

// const api = axios.create({
//   baseURL: API_URL,
//   headers: { "Content-Type": "application/json" },
// });

// const pythonApi = axios.create({
//   baseURL: PYTHON_URL,
//   headers: { "Content-Type": "application/json" },
// });

// api.interceptors.request.use((config) => {
//   const token = Cookies.get("token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// pythonApi.interceptors.request.use((config) => {
//   const token = Cookies.get("token");
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// api.interceptors.response.use(
//   (res) => res,
//   (err) => {
//     if (err.response?.status === 401 && typeof window !== "undefined") {
//       Cookies.remove("token");
//       Cookies.remove("user");
//       window.location.href = "/auth/login";
//     }
//     return Promise.reject(err);
//   },
// );

// export default api;

// export const authApi = {
//   register: (data: any) => api.post("/api/auth/register", data),
//   login: (data: any) => api.post("/api/auth/login", data),
// };

// export const jobsApi = {
//   getAll: () => api.get("/api/jobs"),
//   getById: (id: string) => api.get(`/api/jobs/${id}`),
//   adminGetAll: () => api.get("/api/jobs/admin/all"),
//   create: (data: any) => api.post("/api/jobs/admin/create", data),
//   update: (id: string, data: any) => api.put(`/api/jobs/admin/${id}`, data),
//   delete: (id: string) => api.delete(`/api/jobs/admin/${id}`),
//   uploadGd: (id: string, file: File) => {
//     const fd = new FormData();
//     fd.append("gd", file);
//     return api.post(`/api/jobs/admin/${id}/upload-gd`, fd, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });
//   },
// };

// export const applicationsApi = {
//   apply: (jobId: string, resumeId: string) =>
//     api.post(`/api/applications/apply/${jobId}`, { resumeId }),
//   myApplications: () => api.get("/api/applications/my"),
//   getById: (id: string) => api.get(`/api/applications/${id}`),
//   markInterviewDone: (id: string) =>
//     api.patch(`/api/applications/${id}/interview-done`),
//   adminAll: () => api.get("/api/applications/admin/all"),
//   adminByJob: (jobId: string) =>
//     api.get(`/api/applications/admin/job/${jobId}`),
//   updateStatus: (id: string, data: any) =>
//     api.put(`/api/applications/admin/${id}/status`, data),
// };

// export const usersApi = {
//   getProfile: () => api.get("/api/users/profile"),
//   updateProfile: (data: any) => api.put("/api/users/profile", data),
//   getResumes: () => api.get("/api/users/resumes"),
//   uploadResume: (file: File) => {
//     const fd = new FormData();
//     fd.append("resume", file);
//     return api.post("/api/users/resumes", fd, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });
//   },
//   setDefaultResume: (resumeId: string) =>
//     api.put(`/api/users/resumes/${resumeId}/default`),
//   deleteResume: (resumeId: string) =>
//     api.delete(`/api/users/resumes/${resumeId}`),
// };

// export const adminApi = {
//   dashboard: () => api.get("/api/admin/dashboard"),
//   allUsers: () => api.get("/api/users/admin/all"),
// };

// export const interviewApi = {
//   start: (data: { applicationId: string; jobId: string }) =>
//     api.post("/api/interview/start", data),
//   answer: (data: { sessionId: string; answer: string }) =>
//     api.post("/api/interview/answer", data),
//   getSession: (sessionId: string) =>
//     api.get(`/api/interview/session/${sessionId}`),
// };

// export const interviewAdminApi = {
//   getSession: (sessionId: string) =>
//     api.get(`/api/interview/admin/session/${sessionId}`),
//   getByApplication: (applicationId: string) =>
//     api.get(`/api/interview/admin/application/${applicationId}`),
// };

// // ── Notifications API ─────────────────────────────────────────
// export const notificationsApi = {
//   getAll: () => api.get("/api/notifications"),
//   markRead: (id: string) => api.patch(`/api/notifications/${id}/read`),
//   markAllRead: () => api.patch("/api/notifications/read-all"),
//   delete: (id: string) => api.delete(`/api/notifications/${id}`),
// };

import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const PYTHON_URL =
  process.env.NEXT_PUBLIC_PYTHON_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

const pythonApi = axios.create({
  baseURL: PYTHON_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

pythonApi.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      Cookies.remove("token");
      Cookies.remove("user");
      window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  },
);

export default api;

export const authApi = {
  register: (data: any) => api.post("/api/auth/register", data),
  login: (data: any) => api.post("/api/auth/login", data),
};

export const jobsApi = {
  getAll: () => api.get("/api/jobs"),
  getById: (id: string) => api.get(`/api/jobs/${id}`),
  adminGetAll: () => api.get("/api/jobs/admin/all"),
  create: (data: any) => api.post("/api/jobs/admin/create", data),
  update: (id: string, data: any) => api.put(`/api/jobs/admin/${id}`, data),
  delete: (id: string) => api.delete(`/api/jobs/admin/${id}`),
  uploadGd: (id: string, file: File) => {
    const fd = new FormData();
    fd.append("gd", file);
    return api.post(`/api/jobs/admin/${id}/upload-gd`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const applicationsApi = {
  apply: (jobId: string, resumeId: string) =>
    api.post(`/api/applications/apply/${jobId}`, { resumeId }),
  myApplications: () => api.get("/api/applications/my"),
  getById: (id: string) => api.get(`/api/applications/${id}`),
  markInterviewDone: (id: string) =>
    api.patch(`/api/applications/${id}/interview-done`),
  adminAll: () => api.get("/api/applications/admin/all"),
  adminByJob: (jobId: string) =>
    api.get(`/api/applications/admin/job/${jobId}`),
  updateStatus: (id: string, data: any) =>
    api.put(`/api/applications/admin/${id}/status`, data),
  adminDelete: (id: string) => api.delete(`/api/applications/admin/${id}`),
};

export const usersApi = {
  getProfile: () => api.get("/api/users/profile"),
  updateProfile: (data: any) => api.put("/api/users/profile", data),
  getResumes: () => api.get("/api/users/resumes"),
  uploadResume: (file: File) => {
    const fd = new FormData();
    fd.append("resume", file);
    return api.post("/api/users/resumes", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  setDefaultResume: (resumeId: string) =>
    api.put(`/api/users/resumes/${resumeId}/default`),
  deleteResume: (resumeId: string) =>
    api.delete(`/api/users/resumes/${resumeId}`),
};

export const adminApi = {
  dashboard: () => api.get("/api/admin/dashboard"),
  allUsers: () => api.get("/api/users/admin/all"),
};

export const interviewApi = {
  start: (data: { applicationId: string; jobId: string }) =>
    api.post("/api/interview/start", data),
  answer: (data: { sessionId: string; answer: string }) =>
    api.post("/api/interview/answer", data),
  getSession: (sessionId: string) =>
    api.get(`/api/interview/session/${sessionId}`),
};

export const interviewAdminApi = {
  getSession: (sessionId: string) =>
    api.get(`/api/interview/admin/session/${sessionId}`),
  getByApplication: (applicationId: string) =>
    api.get(`/api/interview/admin/application/${applicationId}`),
};

// ── Notifications API ─────────────────────────────────────────
export const notificationsApi = {
  getAll: () => api.get("/api/notifications"),
  markRead: (id: string) => api.patch(`/api/notifications/${id}/read`),
  markAllRead: () => api.patch("/api/notifications/read-all"),
  delete: (id: string) => api.delete(`/api/notifications/${id}`),
};
