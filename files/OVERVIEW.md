# Personal Loan Tracker — Project Overview

## Apa ini?

Aplikasi web **pencatatan pinjaman personal**. Bukan fintech, bukan SaaS. Ini tools pribadi untuk mencatat siapa yang pinjam uang ke kita, berapa cicilannya, dan menerima bukti transfer dari peminjam secara manual.

Satu user (owner/admin). Tidak ada fitur multi-user, tidak ada payment gateway, tidak ada KYC. Simpel dan fokus.

---

## Stack

| Layer | Teknologi |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database + Auth | Supabase (PostgreSQL) |
| File Storage | Supabase Storage (bukti transfer) |
| Hosting | Vercel (free tier) |
| Email | Resend (free tier, 3k email/bulan) |
| Scheduler | Vercel Cron Jobs |
| UI Components | Shadcn/ui |
| Styling | Tailwind CSS |
| Language | TypeScript |

---

## Design System

**Tema: Neo Brutalism**

Lihat `DESIGN-SYSTEM.md` untuk spesifikasi lengkap warna, tipografi, komponen, dan aturan styling.

---

## Fitur Utama

### 1. Manajemen Peminjam
- Tambah, edit, hapus data peminjam
- Profil peminjam: nama, nomor HP, nomor rekening
- Lihat semua pinjaman aktif per peminjam

### 2. Manajemen Pinjaman
- Buat pinjaman baru (pokok, bunga, tenor, tanggal mulai)
- Hitung cicilan otomatis (bunga flat)
- Generate jadwal angsuran per bulan
- Denda keterlambatan (configurable)
- Status pinjaman: `active` | `completed` | `overdue`

### 3. Pembayaran via Bukti Transfer
- Peminjam upload foto/screenshot bukti transfer
- Admin (kita) review dan approve/reject manual
- Setelah approve → cicilan otomatis ter-update
- Preview dan simpan semua bukti di Supabase Storage

### 4. Dashboard
- Total outstanding semua pinjaman aktif
- Daftar tagihan jatuh tempo 7 hari ke depan
- Kas masuk bulan ini
- Ringkasan per peminjam

### 5. Notifikasi Email
- H-3 sebelum jatuh tempo → email ke admin
- Bukti transfer baru masuk → email ke admin
- Pinjaman lunas → email notifikasi

---

## User Flow

```
Admin login
    ↓
Dashboard (lihat overview semua pinjaman)
    ↓
Tambah Peminjam → Buat Pinjaman → Generate Jadwal
    ↓
Peminjam bayar → Upload bukti transfer (via link khusus)
    ↓
Admin dapat notif → Review bukti → Approve
    ↓
Cicilan otomatis marked as "paid"
    ↓
Jika semua cicilan lunas → Status pinjaman jadi "completed"
```

---

## Folder Structure (Target)

```
/app
  /(auth)
    /login
  /(dashboard)
    /page.tsx               ← Dashboard utama
    /borrowers
      /page.tsx             ← List semua peminjam
      /[id]/page.tsx        ← Detail peminjam
    /loans
      /page.tsx             ← List semua pinjaman
      /new/page.tsx         ← Form buat pinjaman baru
      /[id]/page.tsx        ← Detail pinjaman + jadwal cicilan
    /payments
      /page.tsx             ← List semua pembayaran masuk
      /[id]/page.tsx        ← Detail bukti transfer
  /pay
    /[token]/page.tsx       ← Halaman publik upload bukti (tanpa login)
/components
  /ui                       ← Shadcn components
  /borrowers
  /loans
  /payments
  /dashboard
/lib
  /supabase.ts
  /utils.ts
  /calculations.ts          ← Logika hitung cicilan, bunga, denda
/types
  /index.ts
```

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_APP_URL=
CRON_SECRET=
```

---

## Referensi File Lain

- `DESIGN-SYSTEM.md` — Warna, tipografi, komponen Neo Brutalism
- `DATABASE.md` — Skema Supabase lengkap (tabel, kolom, relasi, RLS)
- `FEATURES.md` — Spesifikasi detail setiap fitur + edge cases
- `PAGES.md` — Wireframe dan spec per halaman
