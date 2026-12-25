# Panduan Deploy Frontend FitGym (React + Vite)

Frontend ini adalah Single Page Application (SPA). Saat pengguna mengakses atau me-refresh URL seperti `/admin/dashboard` atau `/member/checkout/2`, server hosting **wajib** mengarahkan semua path ke `index.html`.

File rewrite sudah disediakan:
- **Vercel:** [vercel.json](./vercel.json)
- **Netlify / Cloudflare Pages:** [public/_redirects](./public/_redirects)
- **Apache / Laragon / cPanel:** [public/.htaccess](./public/.htaccess)

## 1. Deploy ke Vercel
1. Push folder `frontend/` (atau seluruh repo dengan Root Directory `frontend`).
2. Pengaturan build:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Tambahkan Environment Variable:
   - `VITE_API_URL` = `https://<domain-backend-anda>/api`
4. Klik **Deploy**.

## 2. Deploy ke Netlify
1. Hubungkan repositori dengan **Base directory** `frontend`, **Build command** `npm run build`, dan **Publish directory** `dist`.
2. Tambahkan Environment Variable `VITE_API_URL=https://<domain-backend-anda>/api`.
3. File `public/_redirects` otomatis disalin ke `dist/_redirects` saat build.

## 3. Update CORS di Backend Laravel
Setelah mendapat URL frontend online (misalnya `https://fitgym-app.vercel.app`), perbarui variabel `FRONTEND_URL` pada environment backend (misalnya di Railway):

```env
FRONTEND_URL=https://fitgym-app.vercel.app
```

> Untuk mengizinkan lebih dari satu origin (misalnya lokal + produksi), pisahkan dengan koma:
> `FRONTEND_URL=http://localhost:5173,https://fitgym-app.vercel.app`
