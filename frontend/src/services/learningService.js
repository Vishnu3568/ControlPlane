import api from './api';

export const learningService = {
  getSemesters: async () => {
    const res = await api.get('/learning/semesters');
    return res.data;
  },
  createSemester: async (data) => {
    const res = await api.post('/learning/semesters', data);
    return res.data;
  },
  getSubjects: async (semesterId) => {
    const params = semesterId ? { semester_id: semesterId } : {};
    const res = await api.get('/learning/subjects', { params });
    return res.data;
  },
  createSubject: async (data) => {
    const res = await api.post('/learning/subjects', data);
    return res.data;
  },
  updateSubject: async (id, data) => {
    const res = await api.put(`/learning/subjects/${id}`, data);
    return res.data;
  },
  deleteSubject: async (id) => {
    const res = await api.delete(`/learning/subjects/${id}`);
    return res.data;
  },
  createTopic: async (data) => {
    const res = await api.post('/learning/topics', data);
    return res.data;
  },
  updateTopic: async (id, data) => {
    const res = await api.put(`/learning/topics/${id}`, data);
    return res.data;
  },
  deleteTopic: async (id) => {
    const res = await api.delete(`/learning/topics/${id}`);
    return res.data;
  },
  logStudySession: async (data) => {
    const res = await api.post('/learning/sessions', data);
    return res.data;
  },
  getStudySessions: async () => {
    const res = await api.get('/learning/sessions');
    return res.data;
  },
  getNotes: async (subjectId) => {
    const params = subjectId ? { subject_id: subjectId } : {};
    const res = await api.get('/learning/notes', { params });
    return res.data;
  },
  createNote: async (data) => {
    const res = await api.post('/learning/notes', data);
    return res.data;
  }
};

