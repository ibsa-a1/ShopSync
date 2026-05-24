import api from './api.js';

export const getCategories = () => api.get('/api/categories');
export const getCategory = (id) => api.get(`/api/categories/${id}`);
export const createCategory = (data) => api.post('/api/categories', data);
export const updateCategory = (id, data) => api.put(`/api/categories/${id}`, data);
export const deleteCategory = (id) => api.delete(`/api/categories/${id}`);
export const addKeyword = (id, keyword) => api.post(`/api/categories/${id}/keywords`, { keyword });
export const removeKeyword = (id, keyword) => api.delete(`/api/categories/${id}/keywords`, { data: { keyword } });
