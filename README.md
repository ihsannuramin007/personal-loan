# LoanTracker — Personal Loan Tracker

Aplikasi web pencatatan pinjaman personal. Satu admin, banyak peminjam. Tidak ada payment gateway — pembayaran dilakukan via bukti transfer manual.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Framework | Next.js 14 (App Router) |
| Database + Auth | Supabase (PostgreSQL + Auth) |
| File Storage | Supabase Storage |
| Hosting | Vercel |
| Email | Resend |
| Scheduler | Vercel Cron Jobs |
| Styling | Tailwind CSS (Neo Brutalism) |
| Language | TypeScript |

---

## Fitur

- **Dashboard** — overview total outstanding, cicilan jatuh tempo, pembayaran pending
- **Manajemen Peminjam** — tambah, edit, nonaktifkan peminjam
- **Manajemen Pinjaman** — buat pinjaman dengan kalkulasi cicilan otomatis (bunga flat), generate jadwal cicilan
- **Upload Bukti Transfer** — peminjam upload via link publik tanpa perlu login
- **Review Pembayaran** — admin approve/reject bukti transfer, update status cicilan otomatis
- **Notifikasi Email** — via Resend: bukti masuk, H-3 jatuh tempo, pinjaman lunas
- **Cron Jobs** — auto-mark overdue cicilan, kirim reminder harian

---

## Quick Start

```bash
# 1. Clone dan install
git clone <repo-url>
cd personal-loan-tracker
npm install

# 2. Setup environment
cp .env.example .env.local
# Edit .env.local dengan kredensial Supabase, Resend, dll

# 3. Setup database (lihat Setup.md untuk langkah detail)
# Jalankan supabase/schema.sql di Supabase SQL Editor

# 4. Run dev server
npm run dev
```

Buka `http://localhost:3000` — akan redirect ke `/login`.

---

## Struktur Folder

```
/app
  /(auth)/login/          → Halaman login
  /(dashboard)/           → Semua halaman admin (dilindungi auth)
    page.tsx              → Dashboard
    /borrowers/           → CRUD peminjam
    /loans/               → CRUD pinjaman + kalkulasi
    /payments/            → List & review pembayaran
  /pay/[token]/           → Halaman publik upload bukti (tanpa login)
  /api/cron/              → Endpoint cron jobs
  /api/notify-payment/    → Email notif saat upload

/components
  /ui/                    → Button, Input, Select, Modal, Toast
  /shared/                → BrutalCard, StatusBadge, ProgressBar, FileUpload, dll
  /dashboard/             → MetricCard
  /loans/                 → LoanCard, InstallmentTable, LoanCalculatorPreview
  /payments/              → PaymentCard, ProofPreview
  Sidebar.tsx

/lib
  supabase.ts             → createServerClient, createBrowserClient
  calculations.ts         → calculateLoan, formatCurrency, calculateLateFee
  utils.ts                → formatDate, cn, getUploadUrl
  email.ts                → Resend email functions

/types
  index.ts                → Semua TypeScript types

/supabase
  schema.sql              → Full database schema
```

---

## Design System

**Neo Brutalism** — border tebal, offset shadow, warna solid, tipografi bold.

- Background: `#FFFBF0` (cream)
- Accent: `#FFD700` (kuning)
- Danger: `#FF4747`
- Shadow: `4px 4px 0px #0D0D0D`
- Font: Space Grotesk (display), DM Sans (body), Space Mono (angka)

Lihat `files/DESIGN-SYSTEM.md` untuk spec lengkap.

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_APP_URL=
ADMIN_EMAIL=
CRON_SECRET=
```

---

## Deploy ke Vercel

1. Push ke GitHub
2. Import di vercel.com
3. Set environment variables
4. Deploy — cron jobs otomatis aktif dari `vercel.json`

Lihat `Setup.md` untuk panduan lengkap.
