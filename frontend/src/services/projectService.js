import api from './api';

export const projectService = {
  getProjects: async () => {
    const res = await api.get('/projects');
    return res.data;
  },
  getProject: async (id) => {
    const res = await api.get(`/projects/${id}`);
    return res.data;
  },
  createProject: async (data) => {
    const res = await api.post('/projects', data);
    return res.data;
  },
  updateProject: async (id, data) => {
    const res = await api.put(`/projects/${id}`, data);
    return res.data;
  },
  deleteProject: async (id) => {
    const res = await api.delete(`/projects/${id}`);
    return res.data;
  },
  autoImport: async () => {
    const res = await api.post('/projects/auto-import');
    return res.data;
  },
  createTask: async (data) => {
    const res = await api.post('/projects/tasks', data);
    return res.data;
  },
  updateTask: async (id, data) => {
    const res = await api.put(`/projects/tasks/${id}`, data);
    return res.data;
  },
  deleteTask: async (id) => {
    const res = await api.delete(`/projects/tasks/${id}`);
    return res.data;
  },
  createAdr: async (data) => {
    const res = await api.post('/projects/adrs', data);
    return res.data;
  }
};

