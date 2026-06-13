# CLAUDE.md — Panduan untuk Claude Code

> File ini adalah entry point utama. Baca ini dulu, lalu baca file lain sesuai kebutuhan task.

---

## Project Ini Apa?

**Personal Loan Tracker** — aplikasi web untuk mencatat pinjaman personal. Satu admin (kita sendiri), banyak peminjam. Pembayaran dilakukan dengan upload bukti transfer manual, tidak ada payment gateway.

**Sifat project:** Personal tool, bukan SaaS. Tidak ada multi-tenant, tidak ada registrasi user baru.

---

## Baca File Ini Sesuai Task

| Mau ngerjain apa? | Baca file ini |
|---|---|
| Setup project baru / understand struktur | `OVERVIEW.md` |
| Bikin atau edit UI komponen | `DESIGN-SYSTEM.md` |
| Bikin atau edit tabel / query database | `DATABASE.md` |
| Implementasi fitur baru | `FEATURES.md` |
| Bikin halaman baru | `PAGES.md` + `DESIGN-SYSTEM.md` |

---

## Aturan Koding yang Wajib Diikuti

### 1. Design
- **NEO BRUTALISM.** Lihat `DESIGN-SYSTEM.md` untuk semua rules.
- Tidak ada `border-radius` kecuali `rounded-full` untuk avatar.
- Tidak ada gradient, tidak ada blur shadow.
- Semua shadow: `shadow-[4px_4px_0px_#0D0D0D]` (offset solid).
- Hover button: translate + shadow mengecil (efek "ditekan").
- Nominal Rp selalu pakai `font-mono` (Space Mono).
- Background halaman: `#FFFBF0` (cream), bukan putih.

### 2. TypeScript
- Semua file pakai TypeScript.
- Types ada di `/types/index.ts` — gunakan types yang sudah ada, tambahkan di sini jika perlu.
- Tidak ada `any` kecuali terpaksa dan diberi komentar alasannya.

### 3. Next.js App Router
- Pakai App Router (`/app` directory), bukan Pages Router.
- Server Components by default — tambahkan `'use client'` hanya jika perlu interaktivitas client-side.
- Data fetching: Supabase di server component langsung (bukan SWR/React Query untuk data awal).
- Form submission: pakai Server Actions.

### 4. Supabase
- Client Supabase: `/lib/supabase.ts` — ada dua client: `createServerClient()` untuk server components, `createBrowserClient()` untuk client components.
- Jangan buat koneksi Supabase baru di luar `/lib/supabase.ts`.
- Upload file ke bucket `payment-proofs`, path: `uploads/{loan_id}/{timestamp}_{filename}`.

### 5. Error Handling
- Semua async operation pakai try/catch.
- Tampilkan error yang meaningful ke user (bukan "Something went wrong").
- Form validation: client-side dengan HTML5 attributes + server-side di Server Action.

---

## Cara Install & Run

```bash
# Clone dan install
git clone ...
cd personal-loan-tracker
npm install

# Setup env
cp .env.example .env.local
# Isi NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, dll

# Run dev
npm run dev
```

---

## Hal yang Perlu Disetup Sekali di Supabase

1. Buat project di supabase.com
2. Jalankan SQL dari `DATABASE.md` (semua `create table`, `create policy`, `create function`)
3. Buat bucket `payment-proofs` di Storage
4. Setup Auth: aktifkan Email provider, matikan "Confirm email" (karena kita satu user, langsung bisa login)
5. Buat user admin: di Supabase dashboard → Auth → Users → Add User

---

## Struktur File yang Sudah Ada / Perlu Dibuat

```
/app
  layout.tsx              ← Root layout, import fonts (Space Grotesk, DM Sans, Space Mono)
  /(auth)
    /login/page.tsx
  /(dashboard)
    layout.tsx            ← Sidebar layout
    /page.tsx             ← Dashboard
    /borrowers
      /page.tsx
      /[id]/page.tsx
      /new/page.tsx
    /loans
      /page.tsx
      /new/page.tsx
      /[id]/page.tsx
    /payments
      /page.tsx
      /[id]/page.tsx
  /pay
    /[token]/page.tsx     ← Public, no auth
  /api
    /cron
      /check-overdue/route.ts
      /send-reminders/route.ts

/components
  /ui                     ← Shadcn components (dimodifikasi)
  /shared
    BrutalCard.tsx
    StatusBadge.tsx
    CurrencyDisplay.tsx
    ...

/lib
  supabase.ts
  utils.ts
  calculations.ts

/types
  index.ts
```

---

## Catatan Penting

- **Halaman `/pay/[token]`** adalah satu-satunya halaman publik (tanpa login). Semua route lain di `/dashboard` memerlukan auth.
- **Upload file** disimpan di Supabase Storage, bukan di server lokal.
- **Cron jobs** dijalankan via Vercel Cron — test manual dengan hit endpoint + header `Authorization: Bearer {CRON_SECRET}`.
- **Tidak ada realtime** — data di-refresh saat page load. Tidak perlu Supabase Realtime subscription.
- **Email via Resend** — template sederhana, tidak perlu HTML email yang fancy.

---

## Kalkulasi Cicilan (Bunga Flat)

```
monthly_interest = principal × (interest_rate / 100)
monthly_principal = principal / tenor_months
monthly_payment = monthly_principal + monthly_interest
```

Implementasi lengkap ada di `/lib/calculations.ts` (lihat `FEATURES.md`).
