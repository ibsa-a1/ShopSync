import api from './api.js';

export const login = (email, password) => api.post('/api/auth/login', { email, password });
export const logout = () => api.post('/api/auth/logout');
export const refreshToken = () => api.post('/api/auth/refresh');
export const getCurrentUser = () => api.get('/api/auth/me');
