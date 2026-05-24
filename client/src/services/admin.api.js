import api from './api.js';

export const getStats = () => api.get('/api/admin/stats');
export const getLogs = (page = 1) => api.get('/api/admin/logs', { params: { page } });
export const getDuplicates = () => api.get('/api/admin/duplicates');
export const resolveFlag = (id, action) => api.post(`/api/admin/duplicates/${id}/resolve`, { action });
export const getSyncStatus = () => api.get('/api/admin/sync-status');
