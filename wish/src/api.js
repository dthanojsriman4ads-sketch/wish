import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const createWish = async (formData) => {
  const response = await api.post('/wishes', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const listWishes = async () => {
  const response = await api.get('/wishes');
  return response.data;
};

export const getWish = async (id) => {
  const response = await api.get(`/wishes/${id}`);
  return response.data;
};

export const verifyWishPin = async (id, pin) => {
  const formData = new FormData();
  formData.append('pin', pin);
  const response = await api.post(`/wishes/${id}/verify`, formData);
  return response.data;
};

export const deleteWish = async (id) => {
  const response = await api.delete(`/wishes/${id}`);
  return response.data;
};

export const updateWish = async (id, formData) => {
  const response = await api.put(`/wishes/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export default api;
