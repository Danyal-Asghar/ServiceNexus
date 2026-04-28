import api from './axios';

export const searchProviders = (params) => api.get('/providers', { params });
export const getProviderProfile = (id) => api.get(`/providers/${id}`);
export const getCategories = () => api.get('/providers/categories');
