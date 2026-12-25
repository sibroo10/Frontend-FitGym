# FitGym Frontend — React SPA (UAS)

Antarmuka web Single Page Application (SPA) untuk sistem manajemen gym dan membership **FitGym**, dibangun dengan **Vite + React**, **React Router**, **Axios**, **Bootstrap 5.3 + Sass**, dan **Chart.js (`react-chartjs-2`)**.

## Teknologi & Tema
- **Stack:** Vite 6, React 19 (JavaScript), React Router 7, Axios, Bootstrap 5.3 + Sass, Bootstrap Icons, Chart.js
- **Tema Kosmik:** Navy `#14113a`, Emas `#ffd166`, Pink `#ff5c8a`
- **Font:** `Bricolage Grotesque` (judul) & `DM Sans` (isi)
- **Mode Gelap/Terang:** Disimpan di `localStorage` dengan key `fitgym_theme`
- **Aksesibilitas:** Efek bintang kursor, glow kartu, dan angka naik (`useCountUp`) otomatis nonaktif bila perangkat mengaktifkan `prefers-reduced-motion`.

## Menjalankan Secara Lokal
1. Pastikan backend Laravel sudah berjalan (gunakan PHP 8.3 di Terminal Laragon):
   ```powershell
   php artisan serve
   ```
   Backend aktif di `http://127.0.0.1:8000` (API: `http://127.0.0.1:8000/api`).

2. Masuk ke folder `frontend/`, salin `.env.example` menjadi `.env` (jika belum ada), lalu jalankan dev server:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Frontend berjalan di `http://localhost:5173`.

3. Build produksi:
   ```powershell
   npm run build
   ```

## Variabel Lingkungan (`frontend/.env`)
```env
VITE_API_URL=http://127.0.0.1:8000/api
```
*(Ganti menjadi `http://api-fitgym.test/api` bila menggunakan Virtual Host Laragon.)*

## Struktur Folder `src/`
- `api/` — instance Axios + interceptor token/401 (`client.js`) serta fungsi API per modul (`auth.js`, `admin.js`, `member.js`)
- `context/` — `AuthContext.jsx` (state user/token, restore sesi via `GET /me`, login, register, logout)
- `routes/` — `ProtectedRoute.jsx`, `RoleRoute.jsx`, `GuestRoute.jsx`
- `layouts/` — `AdminLayout.jsx` (sidebar kiri + offcanvas HP) & `MemberLayout.jsx` (navbar atas)
- `components/` — `DataTable`, `Pagination`, `SearchFilter`, `FormError`, `ConfirmModal`, `FormModal`, `Loading`, `EmptyState`, `Alert`, `ThemeToggle`, `StatusBadge`, `PaymentProofPreview`
- `pages/auth/` — `LoginPage`, `RegisterPage`
- `pages/admin/` — `AdminDashboardPage`, `AdminPlansPage`, `AdminVouchersPage`, `AdminUsersPage`, `AdminClassesPage`, `AdminPaymentsPage`, `AdminPaymentDetailPage`, `AdminAttendancesPage`, `AdminReportsPage`
- `pages/member/` — `MemberDashboardPage`, `MemberPlansPage`, `MemberCheckoutPage`, `MemberPaymentsPage`, `MemberPaymentDetailPage`, `MemberAttendancesPage`, `MemberClassesPage`, `MemberBookingsPage`
- `pages/` — `ForbiddenPage` (403) & `NotFoundPage` (404)
- `styles/` — `_variables.scss`, `_gym.scss`, `main.scss`
- `hooks/` & `utils/` — `useTheme`, `useCosmicEffects`, `useCountUp`, `theme.js`, `cosmicEffects.js`, `format.js`

## Catatan Kecocokan API Aktual
- Bukti bayar (`POST /api/my/payments`) menggunakan field `proof_file` dengan validasi backend aktual: **JPG, JPEG, atau PNG**, maksimal **3 MB**.
- Bukti bayar ditampilkan melalui endpoint privat `GET /api/payments/{id}/proof` sebagai **Blob** dengan token Bearer (bukan URL publik).
- Update kelas dengan gambar (`PUT /api/admin/classes/{id}`) mengirim `FormData` via `POST` dengan field `_method=PUT`.
- Kelola pengguna (`/admin/users`) tidak memiliki tombol hapus — hanya aktifkan/nonaktifkan.

## Checklist 9 Skenario Pengujian UAS
Gunakan daftar ini saat menguji langsung bersama backend Laravel:

1. **Login benar & salah:** Login admin → masuk `/admin/dashboard`; login member → masuk `/member/dashboard`; password salah → pesan error tampil; akun nonaktif → ditolak `403`.
2. **Logout & restore sesi:** Refresh halaman tetap login lewat `GET /me`; klik Keluar menghapus token & mengarahkan ke `/login`; akses token tidak valid (`401`) otomatis diarahkan ke `/login`.
3. **Hak akses (403/404):** Member membuka `/admin/dashboard` → diarahkan ke `/403`; admin membuka `/member/plans` → diarahkan ke `/403`; URL acak → halaman `/404`.
4. **Tampil data dari API:** Dashboard admin (2 grafik), dashboard member, paket, voucher, user, pembayaran, presensi, laporan, kelas, dan booking menampilkan data asli dari REST API.
5. **CRUD & konfirmasi:** Tambah/ubah/hapus paket & voucher; tambah/ubah/aktifkan/nonaktifkan user (tanpa hapus); konfirmasi modal muncul sebelum hapus, nonaktifkan, setujui, booking, dan batal.
6. **Validasi form (`422`):** Kirim form kosong/tidak valid pada login, register, paket, voucher, user, kelas, checkout, dan tolak pembayaran tanpa alasan → pesan error tampil di bawah input terkait.
7. **Search, filter, sorting, pagination:** Ketik pencarian (debounce), ubah filter/sort/halaman → query string URL berubah dan bertahan saat halaman di-refresh.
8. **Upload & preview privat:** Checkout dengan cek voucher & preview file bukti bayar sebelum kirim; admin membuka `/admin/payments/:id` dan melihat bukti lewat Blob + Bearer token; admin upload gambar kelas (`<= 2 MB`).
9. **Fitur baru Kelas Gym & Booking:** Admin membuat kelas & melihat peserta serta menandai hadir; member melihat sisa kuota, melakukan booking, dan membatalkan booking (aturan minimal 2 jam sebelum mulai).

## Panduan Deploy
Lihat [DEPLOY.md](./DEPLOY.md) untuk konfigurasi Vercel, Netlify, Apache, dan pembaruan CORS `FRONTEND_URL`.
