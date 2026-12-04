import api from './api';

export const aiService = {
  getConversations: async () => {
    const res = await api.get('/ai/conversations');
    return res.data;
  },
  getConversation: async (id) => {
    const res = await api.get(`/ai/conversations/${id}`);
    return res.data;
  },
  createConversation: async (data) => {
    const res = await api.post('/ai/conversations', data);
    return res.data;
  },
  deleteConversation: async (id) => {
    const res = await api.delete(`/ai/conversations/${id}`);
    return res.data;
  },
  chat: async (data) => {
    const res = await api.post('/ai/chat', data);
    return res.data;
  }
};

