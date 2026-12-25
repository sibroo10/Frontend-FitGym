import apiClient from './client';

// Paket Membership
export async function getAdminPlans(params) {
  const res = await apiClient.get('/admin/plans', { params });
  return res.data;
}

export async function createAdminPlan(payload) {
  const res = await apiClient.post('/admin/plans', payload);
  return res.data;
}

export async function updateAdminPlan(id, payload) {
  const res = await apiClient.put(`/admin/plans/${id}`, payload);
  return res.data;
}

export async function deleteAdminPlan(id) {
  const res = await apiClient.delete(`/admin/plans/${id}`);
  return res.data;
}

// Voucher
export async function getAdminVouchers(params) {
  const res = await apiClient.get('/admin/vouchers', { params });
  return res.data;
}

export async function createAdminVoucher(payload) {
  const res = await apiClient.post('/admin/vouchers', payload);
  return res.data;
}

export async function updateAdminVoucher(id, payload) {
  const res = await apiClient.put(`/admin/vouchers/${id}`, payload);
  return res.data;
}

export async function deleteAdminVoucher(id) {
  const res = await apiClient.delete(`/admin/vouchers/${id}`);
  return res.data;
}

// Pengguna (tanpa DELETE)
export async function getAdminUsers(params) {
  const res = await apiClient.get('/admin/users', { params });
  return res.data;
}

export async function createAdminUser(payload) {
  const res = await apiClient.post('/admin/users', payload);
  return res.data;
}

export async function updateAdminUser(id, payload) {
  const res = await apiClient.put(`/admin/users/${id}`, payload);
  return res.data;
}

export async function patchAdminUser(id, payload) {
  const res = await apiClient.patch(`/admin/users/${id}`, payload);
  return res.data;
}

// Validasi Pembayaran
export async function getAdminPayments(params) {
  const res = await apiClient.get('/admin/payments', { params });
  return res.data;
}

export async function getAdminPayment(id) {
  const res = await apiClient.get(`/admin/payments/${id}`);
  return res.data;
}

export async function approveAdminPayment(id) {
  const res = await apiClient.post(`/admin/payments/${id}/approve`);
  return res.data;
}

export async function rejectAdminPayment(id, rejectReason) {
  const res = await apiClient.post(`/admin/payments/${id}/reject`, {
    reject_reason: rejectReason,
  });
  return res.data;
}

// Presensi & Member Aktif
export async function getAdminAttendances(params) {
  const res = await apiClient.get('/admin/attendances', { params });
  return res.data;
}

export async function createAdminAttendance(userId) {
  const res = await apiClient.post('/admin/attendances', { user_id: Number(userId) });
  return res.data;
}

export async function deleteAdminAttendance(id) {
  const res = await apiClient.delete(`/admin/attendances/${id}`);
  return res.data;
}

export async function getActiveMembers(params) {
  const res = await apiClient.get('/admin/members/active', { params });
  return res.data;
}

// Laporan
export async function getAdminReports(params) {
  const res = await apiClient.get('/admin/reports', { params });
  return res.data;
}

// Kelas Gym & Kehadiran Peserta
export async function getAdminClasses(params) {
  const res = await apiClient.get('/admin/classes', { params });
  return res.data;
}

export async function createAdminClass(formData) {
  const res = await apiClient.post('/admin/classes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function updateAdminClass(id, formData) {
  formData.append('_method', 'PUT');
  const res = await apiClient.post(`/admin/classes/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function deleteAdminClass(id) {
  const res = await apiClient.delete(`/admin/classes/${id}`);
  return res.data;
}

export async function getAdminClassBookings(gymClassId, params) {
  const res = await apiClient.get(`/admin/classes/${gymClassId}/bookings`, { params });
  return res.data;
}

export async function markBookingAttended(bookingId) {
  const res = await apiClient.patch(`/admin/bookings/${bookingId}/attend`);
  return res.data;
}
