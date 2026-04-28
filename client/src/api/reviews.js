import api from './axios';

export const createReview = (data) => api.post('/reviews', data);
export const getProviderReviews = (providerId) => api.get(`/reviews/provider/${providerId}`);
