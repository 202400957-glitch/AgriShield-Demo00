import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically inject JWT Token into requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: async (formData: FormData) => {
    // OAuth2 expects Form Data (username/password)
    const response = await api.post("/auth/token", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  register: async (userData: any) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },
  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};

export const farmsAPI = {
  getFarms: async () => {
    const response = await api.get("/farms/");
    return response.data;
  },
  getFarm: async (id: number) => {
    const response = await api.get(`/farms/${id}`);
    return response.data;
  },
  createFarm: async (farmData: any) => {
    const response = await api.post("/farms/", farmData);
    return response.data;
  },
  updateFarm: async (id: number, farmData: any) => {
    const response = await api.put(`/farms/${id}`, farmData);
    return response.data;
  },
  deleteFarm: async (id: number) => {
    const response = await api.delete(`/farms/${id}`);
    return response.data;
  },
};

export const cropsAPI = {
  diagnoseCrop: async (formData: FormData) => {
    const response = await api.post("/crops/diagnose", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
  getDiagnosisHistory: async () => {
    const response = await api.get("/crops/history");
    return response.data;
  },
};

export const weatherAPI = {
  getForecast: async (lat: number, lng: number) => {
    const response = await api.get(`/weather/forecast?latitude=${lat}&longitude=${lng}`);
    return response.data;
  },
  getIrrigationAdvice: async (lat: number, lng: number, cropType: string) => {
    const response = await api.get(
      `/weather/irrigation-advice?latitude=${lat}&longitude=${lng}&crop_type=${cropType}`
    );
    return response.data;
  },
};

export const marketAPI = {
  getPrices: async () => {
    const response = await api.get("/market/prices");
    return response.data;
  },
  updatePrice: async (id: number, data: any) => {
    const response = await api.put(`/market/prices/${id}`, data);
    return response.data;
  },
  createPrice: async (data: any) => {
    const response = await api.post("/market/prices", data);
    return response.data;
  },
};

export const researchAPI = {
  getArticles: async () => {
    const response = await api.get("/research/articles");
    return response.data;
  },
  publishArticle: async (data: any) => {
    const response = await api.post("/research/articles", data);
    return response.data;
  },
};

export const adminAPI = {
  getStats: async () => {
    const response = await api.get("/admin/stats");
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get("/admin/users");
    return response.data;
  },
  updateUserRole: async (userId: number, role: string) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  },
  getLogs: async () => {
    const response = await api.get("/admin/logs");
    return response.data;
  },
  getModelStatus: async () => {
    const response = await api.get("/admin/model-status");
    return response.data;
  },
  getPermissions: async () => {
    const response = await api.get("/admin/permissions");
    return response.data;
  },
};

export const masterDataAPI = {
  getCountries: async () => {
    const response = await api.get("/master-data/countries");
    return response.data;
  },
  getAdminCountries: async () => {
    const response = await api.get("/master-data/countries/admin");
    return response.data;
  },
  createCountry: async (data: any) => {
    const response = await api.post("/master-data/countries/admin", data);
    return response.data;
  },
  updateCountry: async (id: number, data: any) => {
    const response = await api.put(`/master-data/countries/admin/${id}`, data);
    return response.data;
  },
  deleteCountry: async (id: number) => {
    const response = await api.delete(`/master-data/countries/admin/${id}`);
    return response.data;
  },
};

export default api;
