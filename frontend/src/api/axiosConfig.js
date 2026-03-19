import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/chako', 
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // 👈 დარწმუნდი რომ აქ "token" ქვია
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.warn("ტოკენი ვერ მოიძებნა localStorage-ში!");
  }
  return config;
});

export default api;