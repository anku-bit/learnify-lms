import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  withCredentials: true
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  updatePassword: (data) => API.put('/auth/password', data),
};

// Courses
export const courseAPI = {
  getAll: (params) => API.get('/courses', { params }),
  getOne: (id) => API.get(`/courses/${id}`),
  create: (data) => API.post('/courses', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => API.put(`/courses/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => API.delete(`/courses/${id}`),
  enroll: (id) => API.post(`/courses/${id}/enroll`),
  review: (id, data) => API.post(`/courses/${id}/review`, data),
  uploadVideo: (data, onProgress) => API.post('/courses/upload-video', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
  }),
  getInstructorCourses: () => API.get('/courses/instructor/my-courses'),
};

// Progress
export const progressAPI = {
  update: (data) => API.post('/progress/update', data),
  getCourse: (courseId) => API.get(`/progress/${courseId}`),
  getDashboard: () => API.get('/progress/dashboard'),
  addNote: (data) => API.post('/progress/note', data),
};

// AI
export const aiAPI = {
  getRecommendations: () => API.get('/ai/recommendations'),
  solveDoubt: (data) => API.post('/ai/doubt', data),
  generateQuiz: (data) => API.post('/ai/generate-quiz', data),
  getLearningInsights: () => API.get('/ai/insights'),
  generateLearningPath: (data) => API.post('/ai/learning-path', data),
  getCourseSummary: (courseId) => API.get(`/ai/summary/${courseId}`),
};

// Quizzes
export const quizAPI = {
  getCourseQuizzes: (courseId) => API.get(`/quiz/course/${courseId}`),
  getQuiz: (id) => API.get(`/quiz/${id}`),
  submit: (id, data) => API.post(`/quiz/${id}/submit`, data),
  create: (data) => API.post('/quiz', data),
};

// Certificates
export const certAPI = {
  generate: (courseId) => API.post(`/certificates/generate/${courseId}`),
  getMy: () => API.get('/certificates/my'),
  download: (id) => API.get(`/certificates/download/${id}`, { responseType: 'blob' }),
  verify: (certId) => API.get(`/certificates/verify/${certId}`),
};

// Analytics
export const analyticsAPI = {
  getAdmin: () => API.get('/analytics/admin'),
  getInstructor: () => API.get('/analytics/instructor'),
};

// Payment
export const paymentAPI = {
  createCheckout: (courseId) => API.post('/payment/create-checkout', { courseId }),
  verify: (sessionId) => API.get(`/payment/verify/${sessionId}`),
};

export default API;
