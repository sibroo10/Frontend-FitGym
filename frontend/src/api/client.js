import axios from 'axios';

export const TOKEN_KEY = 'fitgym_token';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    Accept: 'application/json',
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthEndpoint = requestUrl.includes('/login') || requestUrl.includes('/register');

    if (status === 401 && !isAuthEndpoint) {
      window.localStorage.removeItem(TOKEN_KEY);
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      } else if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!error?.response) {
    return 'Tidak dapat terhubung ke server API. Pastikan backend Laravel sedang berjalan.';
  }
  return error.response.data?.message || fallback;
}

export function getValidationErrors(error) {
  if (error?.response?.status === 422 && error.response.data?.errors) {
    return error.response.data.errors;
  }
  return {};
}

export default apiClient;
