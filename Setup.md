# Setup Guide — LoanTracker

Panduan setup lengkap dari nol hingga aplikasi berjalan di production.

---

## Prasyarat

- Node.js 18+ dan npm
- Akun [Supabase](https://supabase.com) (free tier cukup)
- Akun [Vercel](https://vercel.com) (free tier cukup)
- Akun [Resend](https://resend.com) (free tier: 3.000 email/bulan)

---

## Langkah 1 — Clone & Install

```bash
git clone <repo-url>
cd personal-loan-tracker
npm install
```

---

## Langkah 2 — Buat Project Supabase

1. Buka [supabase.com](https://supabase.com) → **New Project**
2. Isi nama project, password database, dan pilih region terdekat (Singapore)
3. Tunggu project selesai dibuat (~2 menit)

### Ambil Credentials

Di dashboard Supabase → **Settings → API**:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon/public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

---

## Langkah 3 — Setup Database

1. Di Supabase dashboard → **SQL Editor → New Query**
2. Copy seluruh isi file `supabase/schema.sql`
3. Paste ke SQL Editor → klik **Run**
4. Semua tabel, RLS, functions, dan indexes akan dibuat

### Verifikasi

Di **Table Editor**, pastikan 4 tabel sudah ada:
- `borrowers`
- `loans`
- `installments`
- `payments`

Di **Storage**, pastikan bucket `payment-proofs` sudah ada.

---

## Langkah 4 — Setup Auth Supabase

1. Supabase dashboard → **Authentication → Providers**
2. Pastikan **Email** provider aktif
3. Di **Authentication → Email Templates** → opsional: ubah template sesuai selera
4. Matikan "Confirm email" jika tidak mau verifikasi email saat login:
   - **Authentication → Settings → Email Auth** → toggle off "Enable email confirmations"

### Buat User Admin

1. **Authentication → Users → Add User**
2. Isi email dan password admin
3. Simpan — inilah satu-satunya akun yang bisa login

---

## Langkah 5 — Setup Resend (Email)

1. Daftar di [resend.com](https://resend.com)
2. **API Keys → Create API Key** → copy key
3. **Domains** → verifikasi domain kamu (diperlukan untuk kirim dari custom domain)
   - Jika belum punya domain, gunakan `onboarding@resend.dev` untuk testing
4. Di `lib/email.ts`, ubah `from` field ke email domain kamu:
   ```
   from: 'LoanTracker <noreply@yourdomain.com>'
   ```

---

## Langkah 6 — Setup Environment Variables (Local)

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Dari Supabase → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Dari Resend
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx

# URL aplikasi (lokal untuk dev, domain vercel untuk prod)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Email tujuan notifikasi (email admin)
ADMIN_EMAIL=kamu@example.com

# Secret acak untuk proteksi cron jobs
CRON_SECRET=buat-string-acak-yang-panjang-di-sini
```

---

## Langkah 7 — Jalankan Development

```bash
npm run dev
```

Buka `http://localhost:3000` — akan redirect ke `/login`.

Login dengan email/password admin yang sudah dibuat di Supabase.

---

## Langkah 8 — Deploy ke Vercel

### Via Vercel Dashboard

1. Push project ke GitHub
2. Buka [vercel.com](https://vercel.com) → **New Project**
3. Import repository
4. **Environment Variables** — tambahkan semua vars dari `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `NEXT_PUBLIC_APP_URL` ← isi dengan URL Vercel kamu (misal: `https://loan-tracker.vercel.app`)
   - `ADMIN_EMAIL`
   - `CRON_SECRET`
5. Klik **Deploy**

### Via Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

---

## Langkah 9 — Update NEXT_PUBLIC_APP_URL

Setelah dapat URL Vercel:

1. Di Vercel dashboard → **Settings → Environment Variables**
2. Update `NEXT_PUBLIC_APP_URL` ke URL production kamu
3. Redeploy agar perubahan berlaku

Ini penting agar link upload di halaman detail pinjaman mengarah ke URL yang benar.

---

## Cron Jobs

`vercel.json` sudah mengkonfigurasi 2 cron jobs:

| Endpoint | Jadwal | Fungsi |
|---|---|---|
| `/api/cron/check-overdue` | Setiap hari jam 08:00 UTC | Mark installments overdue |
| `/api/cron/send-reminders` | Setiap hari jam 09:00 UTC | Kirim email H-3 reminder |

Cron jobs hanya berjalan di Vercel (tidak di local). Untuk test manual:

```bash
curl -H "Authorization: Bearer YOUR_CRON_SECRET" \
  https://your-app.vercel.app/api/cron/check-overdue
```

---

## Troubleshooting

### Login gagal
- Pastikan email/password admin sudah dibuat di Supabase Auth
- Cek `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` sudah benar

### Upload foto gagal
- Pastikan bucket `payment-proofs` sudah dibuat di Supabase Storage
- Pastikan storage policies sudah dijalankan dari `schema.sql`

### Email tidak terkirim
- Cek `RESEND_API_KEY` valid
- Cek `ADMIN_EMAIL` sudah diisi
- Pastikan domain sudah diverifikasi di Resend (untuk production)

### Cron tidak berjalan
- Cron jobs hanya aktif di Vercel (bukan lokal)
- Pastikan `CRON_SECRET` sama antara `vercel.json` konfigurasi dan environment variable
- Cek Vercel dashboard → **Cron Jobs** untuk lihat log eksekusi

---

## Alur Penggunaan

1. **Admin login** → dashboard
2. **Tambah peminjam** → `/borrowers/new`
3. **Buat pinjaman** → `/loans/new` (pilih peminjam, isi nominal, bunga, tenor)
4. **Copy link upload** dari halaman detail pinjaman → kirim ke peminjam via WhatsApp
5. **Peminjam buka link** → upload bukti transfer (tanpa login)
6. **Admin dapat notif email** → buka `/payments` → review → approve
7. Cicilan otomatis marked as **LUNAS**
8. Jika semua cicilan lunas → status pinjaman jadi **COMPLETED** + email notif
