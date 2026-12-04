import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const systemService = {
  getHealth: async () => {
    const response = await api.get('/system/health');
    return response.data;
  },
  getDashboardSummary: async () => {
    const response = await api.get('/system/dashboard-summary');
    return response.data;
  },
  getSettings: async () => {
    const response = await api.get('/system/settings');
    return response.data;
  },
  updateSetting: async (key, value, description = '') => {
    const response = await api.post('/system/settings', { key, value, description });
    return response.data;
  }
};

export default api;

