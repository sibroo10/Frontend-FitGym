export default function StatusBadge({ status }) {
  const map = {
    pending: { label: 'Menunggu Verifikasi', cls: 'badge-soft-warning' },
    approved: { label: 'Disetujui', cls: 'badge-soft-success' },
    rejected: { label: 'Ditolak', cls: 'badge-soft-danger' },
    active: { label: 'Aktif', cls: 'badge-soft-success' },
    running: { label: 'Berjalan', cls: 'badge-soft-success' },
    scheduled: { label: 'Terjadwal', cls: 'badge-soft-info' },
    expired: { label: 'Berakhir', cls: 'badge-soft-secondary' },
    booked: { label: 'Terdaftar', cls: 'badge-soft-info' },
    attended: { label: 'Hadir', cls: 'badge-soft-success' },
    cancelled: { label: 'Dibatalkan', cls: 'badge-soft-danger' },
  };

  const info = map[status] || { label: status || '-', cls: 'badge-soft-secondary' };

  return (
    <span className={`badge rounded-pill px-3 py-2 ${info.cls}`}>
      {info.label}
    </span>
  );
}
