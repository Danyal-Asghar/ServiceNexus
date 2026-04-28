import api from './axios';

export const getAdminStats = () => api.get('/admin/stats');
export const getAdminUsers = (params) => api.get('/admin/users', { params });
export const toggleUserStatus = (id) => api.patch(`/admin/users/${id}/toggle`);
