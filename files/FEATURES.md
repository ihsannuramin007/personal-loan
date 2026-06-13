# Feature Specifications

Spesifikasi detail setiap fitur — business logic, edge cases, dan behavior yang diharapkan.

---

## 1. Auth (Login Admin)

### Behavior
- Hanya satu user (admin/pemilik). Tidak ada registrasi.
- Pakai Supabase Auth dengan email + password.
- Setelah login, redirect ke `/dashboard`.
- Session persistent (ingat login).
- Jika tidak login, semua route `/dashboard/*` redirect ke `/login`.

### Edge Cases
- Lupa password → Supabase built-in reset via email.
- Tidak ada role management — satu admin, semua akses.

---

## 2. Dashboard

### Metric Cards (tampilkan di atas)
- **Total Outstanding** — sum semua `loans.principal` yang belum lunas (status: active/overdue)
- **Pinjaman Aktif** — count loans dengan status `active`
- **Telat Bayar** — count installments dengan status `overdue`
- **Kas Masuk Bulan Ini** — sum `payments.amount` yang status `approved` di bulan berjalan

### Tagihan Jatuh Tempo
- Tampilkan installments dengan `due_date` dalam 7 hari ke depan (status: `unpaid` atau `overdue`)
- Urutkan: yang paling dekat jatuh tempo di atas
- Tampilkan: nama peminjam, nama pinjaman, nominal, tanggal jatuh tempo, status

### Pembayaran Pending
- Tampilkan payments dengan status `pending` yang belum di-review
- Urutkan: terbaru di atas (berdasarkan `created_at`)

### Behavior
- Data di-refresh setiap kali halaman di-load (SSR / server component)
- Tidak ada realtime subscription (tidak perlu)

---

## 3. Manajemen Peminjam

### List Peminjam (`/borrowers`)
- Tampilkan semua peminjam dalam tabel/card list
- Kolom: Nama, No. HP, Pinjaman Aktif (count), Total Outstanding, Status
- Search by nama
- Filter by status (semua / aktif / tidak aktif)
- Sort by: nama, tanggal dibuat, outstanding

### Tambah Peminjam
- Field: Nama (required), No. HP, Nama Bank, No. Rekening, Catatan
- Validasi: nama tidak boleh kosong, no. HP format angka
- Setelah save → redirect ke detail peminjam

### Detail Peminjam (`/borrowers/[id]`)
- Info profil peminjam
- List semua pinjaman peminjam ini (aktif dan selesai)
- Button: Edit, Nonaktifkan

### Edit Peminjam
- Semua field bisa diedit
- Tidak bisa delete peminjam yang masih punya pinjaman aktif

### Edge Cases
- Peminjam dengan nama yang sama diperbolehkan (tidak ada validasi unik)
- Nonaktifkan peminjam tidak menghapus data, hanya mengubah status

---

## 4. Manajemen Pinjaman

### List Pinjaman (`/loans`)
- Tampilkan semua pinjaman dalam tabel
- Kolom: Nama Peminjam, Pokok, Bunga/bulan, Tenor, Monthly Payment, Progress (cicilan ke-X/Y), Status
- Filter by status
- Search by nama peminjam

### Buat Pinjaman Baru (`/loans/new`)

**Form fields:**
```
Peminjam *          → dropdown select dari daftar borrowers aktif
Pokok Pinjaman *    → angka (Rp), min 10.000
Bunga per Bulan *   → persentase (%), min 0, max 100
Tenor *             → jumlah bulan, min 1, max 120
Tanggal Mulai *     → date picker (tanggal cicilan pertama)
Denda/hari          → angka (Rp), default 0
Catatan             → textarea
```

**Preview kalkulasi (realtime saat input berubah):**
- Cicilan per bulan: `(principal / tenor) + (principal * rate/100)`
- Total yang harus dibayar
- Total bunga
- Preview tabel jadwal cicilan (3 baris pertama + "... dan X bulan lainnya")

**Saat submit:**
1. Simpan loan ke tabel `loans`
2. Generate semua rows `installments` (1 per bulan):
   - `due_date` = `start_date + (n-1) bulan` untuk cicilan ke-n
   - `amount` = `monthly_payment`
   - `principal_portion` = `principal / tenor`
   - `interest_portion` = `principal * rate/100`
3. Redirect ke `/loans/[id]`

### Detail Pinjaman (`/loans/[id]`)

**Tampilkan:**
- Info pinjaman (pokok, bunga, tenor, tanggal mulai)
- Progress: "Cicilan ke 3 dari 12 sudah dibayar"
- Outstanding: total sisa yang belum dibayar
- Tabel jadwal cicilan lengkap

**Tabel Jadwal Cicilan:**
| # | Jatuh Tempo | Nominal | Denda | Status | Bukti |
|---|---|---|---|---|---|
| 1 | 01 Feb 2025 | Rp 1.500.000 | - | LUNAS | [Lihat] |
| 2 | 01 Mar 2025 | Rp 1.500.000 | - | PENDING | [Lihat] |
| 3 | 01 Apr 2025 | Rp 1.500.000 | - | BELUM | - |

**Link upload:**
- Tampilkan URL publik untuk peminjam: `{APP_URL}/pay/{upload_token}`
- Button "Salin Link" untuk copy ke clipboard

### Business Logic — Denda

```typescript
function calculateLateFee(installment: Installment, loan: Loan): number {
  if (installment.status !== 'overdue' && installment.status !== 'paid') return 0
  if (loan.late_fee_per_day === 0) return 0

  const dueDate = new Date(installment.due_date)
  const today = new Date()
  const daysLate = Math.max(0, Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)))

  return daysLate * loan.late_fee_per_day
}
```

### Edge Cases
- Bunga 0% diperbolehkan (pinjaman tanpa bunga)
- Cicilan pertama bisa dimulai di masa lalu (back-dating)
- Tidak bisa hapus loan yang punya payments sudah approved
- Tidak bisa edit loan setelah ada payments approved

---

## 5. Pembayaran & Bukti Transfer

### Halaman Upload Publik (`/pay/[token]`)

Halaman ini **tidak memerlukan login**. Bisa diakses siapa saja yang punya link.

**Tampilkan:**
- Nama peminjam
- Info pinjaman (nominal cicilan, jatuh tempo terdekat)
- Form upload bukti transfer

**Form upload:**
```
Nominal Transfer *    → angka (Rp)
Tanggal Transfer *    → date picker, default hari ini
Bank Pengirim         → text (BCA, Mandiri, dll)
Keterangan            → textarea
Foto/File Bukti *     → file upload (JPG, PNG, PDF, max 5MB)
```

**Saat submit:**
1. Upload file ke Supabase Storage: `payment-proofs/uploads/{loan_id}/{timestamp}_{filename}`
2. Simpan record ke tabel `payments` (status: `pending`)
3. Update installment terdekat yang belum bayar → status `pending`
4. Kirim email notifikasi ke admin (via Resend)
5. Tampilkan halaman sukses dengan pesan "Bukti transfer kamu sudah kami terima. Kami akan verifikasi dalam 1x24 jam."

**Validasi:**
- File max 5MB
- Format: JPG, PNG, JPEG, PDF, WEBP
- Nominal harus > 0
- Tanggal transfer tidak boleh di masa depan

### List Payments (`/payments`)

- Tampilkan semua pembayaran (semua status)
- Filter by status: Pending, Approved, Rejected
- Kolom: Nama Peminjam, Cicilan Ke, Nominal, Tanggal Transfer, Tanggal Upload, Status, Aksi
- Yang paling baru di atas

### Review Payment (`/payments/[id]`)

**Tampilkan:**
- Info pembayaran (nominal, tanggal, bank, keterangan)
- Preview bukti transfer (gambar atau link download untuk PDF)
- Info cicilan yang terkait
- Button: Approve / Reject

**Approve:**
1. Update `payments.status` → `approved`
2. Update `installments.status` → `paid`, isi `paid_at`, `paid_amount`
3. Jika ada denda → catat di `installments.late_fee`
4. Cek jika semua installments sudah paid → update `loans.status` → `completed`
5. Tampilkan toast sukses

**Reject:**
1. Tampilkan modal konfirmasi dengan field "Alasan penolakan" (opsional)
2. Update `payments.status` → `rejected`
3. Update `installments.status` → kembali ke `unpaid` (atau `overdue` jika sudah lewat due date)
4. Simpan `rejection_reason`

### Edge Cases
- Satu cicilan bisa punya beberapa payments (jika reject lalu upload ulang)
- Yang "aktif" (pending/approved) hanya boleh satu per cicilan
- Admin bisa approve partial payment? → **Tidak.** Satu cicilan = satu bukti transfer, satu approve.
- Jika nominal yang diupload tidak sesuai → Admin harus tetap reject manual

---

## 6. Notifikasi Email

Semua email dikirim via **Resend**.

### Email Templates

**1. Bukti Transfer Masuk (ke Admin)**
```
Subject: [LoanTracker] Bukti Transfer Baru — {Nama Peminjam}

Ada bukti transfer baru yang perlu diverifikasi:
- Peminjam: {nama}
- Cicilan ke: {n} dari {total}
- Nominal: Rp {amount}
- Tanggal Transfer: {date}

[Verifikasi Sekarang] → link ke /payments/{id}
```

**2. Pengingat Jatuh Tempo (ke Admin, H-3)**
```
Subject: [LoanTracker] Pengingat — {N} Cicilan Jatuh Tempo dalam 3 Hari

Cicilan berikut akan jatuh tempo pada {date}:
- {Nama Peminjam} — Cicilan ke-{n} — Rp {amount}
- {Nama Peminjam} — Cicilan ke-{n} — Rp {amount}
```

**3. Pinjaman Lunas (ke Admin)**
```
Subject: [LoanTracker] Pinjaman Lunas — {Nama Peminjam}

Pinjaman berikut telah lunas:
- Peminjam: {nama}
- Total Pinjaman: Rp {principal}
- Total Dibayar: Rp {total_payment}
- Selesai pada: {date}
```

### Cron Job Schedule

Via Vercel Cron Jobs (`vercel.json`):

```json
{
  "crons": [
    {
      "path": "/api/cron/check-overdue",
      "schedule": "0 8 * * *"
    },
    {
      "path": "/api/cron/send-reminders",
      "schedule": "0 9 * * *"
    }
  ]
}
```

**`/api/cron/check-overdue`** (tiap hari jam 08:00):
- Jalankan `mark_overdue_installments()` di database
- Protected: cek `Authorization: Bearer {CRON_SECRET}`

**`/api/cron/send-reminders`** (tiap hari jam 09:00):
- Query installments dengan `due_date = today + 3 days` dan status `unpaid`
- Kirim email digest ke admin
- Protected: cek `Authorization: Bearer {CRON_SECRET}`

---

## 7. Kalkulasi (lib/calculations.ts)

```typescript
export interface LoanCalculation {
  monthlyPayment: number
  totalPayment: number
  totalInterest: number
  schedule: InstallmentSchedule[]
}

export interface InstallmentSchedule {
  installmentNumber: number
  dueDate: Date
  amount: number
  principalPortion: number
  interestPortion: number
  remainingBalance: number
}

export function calculateLoan(
  principal: number,
  interestRatePerMonth: number,  // dalam persen, misal: 2 untuk 2%
  tenorMonths: number,
  startDate: Date
): LoanCalculation {
  const monthlyInterest = principal * (interestRatePerMonth / 100)
  const monthlyPrincipal = principal / tenorMonths
  const monthlyPayment = monthlyPrincipal + monthlyInterest

  const totalPayment = monthlyPayment * tenorMonths
  const totalInterest = monthlyInterest * tenorMonths

  const schedule: InstallmentSchedule[] = []
  let remainingBalance = principal

  for (let i = 1; i <= tenorMonths; i++) {
    const dueDate = new Date(startDate)
    dueDate.setMonth(dueDate.getMonth() + (i - 1))

    remainingBalance -= monthlyPrincipal

    schedule.push({
      installmentNumber: i,
      dueDate,
      amount: monthlyPayment,
      principalPortion: monthlyPrincipal,
      interestPortion: monthlyInterest,
      remainingBalance: Math.max(0, remainingBalance)
    })
  }

  return { monthlyPayment, totalPayment, totalInterest, schedule }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
```
