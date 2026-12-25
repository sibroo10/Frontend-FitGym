import apiClient from './client';

export async function loginRequest(credentials) {
  const response = await apiClient.post('/login', credentials);
  return response.data;
}

export async function registerRequest(payload) {
  const response = await apiClient.post('/register', payload);
  return response.data;
}

export async function logoutRequest() {
  const response = await apiClient.post('/logout');
  return response.data;
}

export async function meRequest() {
  const response = await apiClient.get('/me');
  return response.data;
}
