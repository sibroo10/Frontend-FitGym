import apiClient from './client';

export async function getDashboard() {
  const res = await apiClient.get('/dashboard');
  return res.data;
}

export async function getMemberPlans(params) {
  const res = await apiClient.get('/plans', { params });
  return res.data;
}

export async function getMemberPlan(id) {
  const res = await apiClient.get(`/plans/${id}`);
  return res.data;
}

export async function checkVoucher(payload) {
  const res = await apiClient.post('/vouchers/check', payload);
  return res.data;
}

export async function getMyPayments(params) {
  const res = await apiClient.get('/my/payments', { params });
  return res.data;
}

export async function getMyPayment(id) {
  const res = await apiClient.get(`/my/payments/${id}`);
  return res.data;
}

export async function createMyPayment(formData) {
  const res = await apiClient.post('/my/payments', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
}

export async function getPaymentProofBlob(paymentId) {
  const res = await apiClient.get(`/payments/${paymentId}/proof`, {
    responseType: 'blob',
  });
  return res.data;
}

export async function getMyAttendances(params) {
  const res = await apiClient.get('/my/attendances', { params });
  return res.data;
}

// Kelas Gym & Booking
export async function getMemberClasses(params) {
  const res = await apiClient.get('/classes', { params });
  return res.data;
}

export async function bookGymClass(gymClassId) {
  const res = await apiClient.post(`/classes/${gymClassId}/book`);
  return res.data;
}

export async function getMyBookings(params) {
  const res = await apiClient.get('/my/bookings', { params });
  return res.data;
}

export async function cancelMyBooking(bookingId) {
  const res = await apiClient.patch(`/my/bookings/${bookingId}/cancel`);
  return res.data;
}
