import api from './api';

export const growthService = {
  getTodayReview: async () => {
    const res = await api.get('/growth/daily/today');
    return res.data;
  },
  updateDailyReview: async (id, data) => {
    const res = await api.put(`/growth/daily/${id}`, data);
    return res.data;
  },
  getReviewHistory: async () => {
    const res = await api.get('/growth/daily/history');
    return res.data;
  },
  getHabits: async () => {
    const res = await api.get('/growth/habits');
    return res.data;
  },
  createHabit: async (data) => {
    const res = await api.post('/growth/habits', data);
    return res.data;
  },
  toggleHabit: async (habitId, date) => {
    const params = date ? { target_date: date } : {};
    const res = await api.post(`/growth/habits/${habitId}/toggle`, null, { params });
    return res.data;
  },
  getWeeklyRetrospective: async () => {
    const res = await api.get('/growth/retrospective/weekly');
    return res.data;
  }
};

