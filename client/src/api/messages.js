import api from './axios';

export const getMessages = (bookingId) => api.get(`/messages/${bookingId}`);
export const sendMessage = (bookingId, data) => api.post(`/messages/${bookingId}`, data);
