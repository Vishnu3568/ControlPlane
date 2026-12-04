import api from './api';

export const businessService = {
  getOpportunities: async () => {
    const res = await api.get('/business/opportunities');
    return res.data;
  },
  getOpportunity: async (id) => {
    const res = await api.get(`/business/opportunities/${id}`);
    return res.data;
  },
  createOpportunity: async (data) => {
    const res = await api.post('/business/opportunities', data);
    return res.data;
  },
  updateOpportunity: async (id, data) => {
    const res = await api.put(`/business/opportunities/${id}`, data);
    return res.data;
  },
  deleteOpportunity: async (id) => {
    const res = await api.delete(`/business/opportunities/${id}`);
    return res.data;
  },
  createExperiment: async (data) => {
    const res = await api.post('/business/experiments', data);
    return res.data;
  },
  updateExperiment: async (id, data) => {
    const res = await api.put(`/business/experiments/${id}`, data);
    return res.data;
  },
  deleteExperiment: async (id) => {
    const res = await api.delete(`/business/experiments/${id}`);
    return res.data;
  }
};

