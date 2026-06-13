# Pages — Wireframe & UI Spec

Setiap halaman dijelaskan dengan layout, komponen, dan interaksi. Semua halaman menggunakan **Neo Brutalism** design system (lihat `DESIGN-SYSTEM.md`).

---

## Layout Utama (Dashboard Pages)

```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR (w-64, fixed)  │  MAIN CONTENT (flex-1)    │
│  ─────────────────────  │  ─────────────────────    │
│  LoanTracker            │  [Page Header]             │
│  ─────────────────────  │                            │
│  • Dashboard            │  [Page Content]            │
│  • Peminjam             │                            │
│  • Pinjaman             │                            │
│  • Pembayaran           │                            │
│                         │                            │
│  ─────────────────────  │                            │
│  [Keluar]               │                            │
└─────────────────────────────────────────────────────┘
```

**Sidebar details:**
- Background: `#FFFBF0` (cream)
- Border kanan: `2px solid black`
- Logo "LoanTracker" — font Space Grotesk, bold, besar
- Nav item aktif: background kuning + border + shadow offset kecil
- Nav item biasa: hover background cream dark
- Bottom: tombol logout, font kecil

**Main content:**
- Background: `#F0EBD8`
- Padding: `p-8`
- Max width: tidak ada limit (full width)

---

## Halaman Login (`/login`)

```
┌─────────────────────────────────────────┐
│                                         │
│         LOAN TRACKER                    │  ← h1, Space Grotesk, 4xl
│         Sistem Pencatatan Pinjaman      │  ← subtitle, muted
│                                         │
│  ┌──────────────────────────────────┐   │
│  │ [Email Input]                    │   │
│  │ [Password Input]                 │   │
│  │ [MASUK →]                        │   │  ← button kuning, full width
│  └──────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

- Layout: center vertical & horizontal, full screen
- Background: `#FFFBF0`
- Card login: `bg-white border-2 border-black shadow-[8px_8px_0px_#0D0D0D]`
- Width card: `max-w-sm w-full`
- Tidak ada link "daftar"

---

## Dashboard (`/dashboard`)

```
┌─ Page Header ─────────────────────────────────────────┐
│  Dashboard                          [Senin, 12 Jun 2025]│
└───────────────────────────────────────────────────────┘

┌─ Metric Cards (4 kolom) ──────────────────────────────┐
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │
│ │ Outstanding  │ │ Aktif        │ │ Telat Bayar  │ │ Kas Masuk    │ │
│ │ Rp 24.500.000│ │      5       │ │      2       │ │ Rp 3.200.000 │ │
│ └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘ │
└───────────────────────────────────────────────────────┘

┌─ Jatuh Tempo 7 Hari ─────────┐ ┌─ Bukti Masuk ─────────────────┐
│ [Tabel jatuh tempo]          │ │ [List pembayaran pending]      │
│ Nama | Due | Nominal | Status│ │ Nama | Nominal | Waktu | Aksi  │
│ Budi   01/07  1.500.000  TELAT│ │ Sari  500.000  2j lalu  [LIHAT]│
│ Sari   03/07  800.000   UNPAID│ │ Budi  1.500.000 1h lalu [LIHAT]│
└──────────────────────────────┘ └───────────────────────────────┘
```

**Metric card spec:**
- Background: `white`
- Border: `2px solid black`
- Shadow: `4px 4px 0px #0D0D0D`
- Label: 11px, uppercase, `text-gray-500`, Space Grotesk
- Nilai: 2.5rem, bold, Space Mono (untuk nominal Rp), atau sans untuk count
- Padding: `p-6`

**Card Jatuh Tempo & Bukti Masuk:**
- Header card: background kuning
- Tabel dengan border
- Row overdue: highlight background `#FFE8E8`

---

## List Peminjam (`/borrowers`)

```
┌─ Header ────────────────────────────────────────────────┐
│  Peminjam (12)                    [+ TAMBAH PEMINJAM]   │
└─────────────────────────────────────────────────────────┘

┌─ Filter Bar ────────────────────────────────────────────┐
│  [🔍 Cari nama...]    [Status: Semua ▼]                 │
└─────────────────────────────────────────────────────────┘

┌─ Tabel ─────────────────────────────────────────────────┐
│  NAMA        NO. HP       PINJAMAN AKTIF  OUTSTANDING   │
│  ──────────────────────────────────────────────────────  │
│  Budi S.     081234...    2              Rp 15.000.000  │
│  Sari A.     085678...    1              Rp 8.500.000   │
│  (klik row → detail peminjam)                           │
└─────────────────────────────────────────────────────────┘
```

- Tabel full width, header kuning
- Row hover: background cream dark
- Row clickable → `/borrowers/[id]`
- Button "TAMBAH PEMINJAM": kuning, kanan atas

---

## Detail Peminjam (`/borrowers/[id]`)

```
┌─ Header ─────────────────────────────────────────────────┐
│  ← Kembali                                               │
│  Budi Santoso                    [EDIT]  [NONAKTIFKAN]   │
│  ────────────────────────────────────────────────────    │
│  HP: 081234567890                                        │
│  Bank: BCA — 1234567890                                  │
└──────────────────────────────────────────────────────────┘

┌─ Statistik ──────────────────────────────────────────────┐
│  [Total Dipinjam]  [Outstanding]  [Cicilan Lunas]        │
│  Rp 30.000.000     Rp 15.000.000       18                │
└──────────────────────────────────────────────────────────┘

┌─ Pinjaman ──────────────────────────────────────────────┐
│  Pinjaman Aktif (2)                  [+ BUAT PINJAMAN]  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │ [AKTIF]  Rp 10.000.000 · 2% · 12 bulan           │   │
│  │ Progress: ████████░░░ 8/12 cicilan                │   │
│  │ Jatuh tempo berikutnya: 01 Jul 2025               │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

- Tombol "BUAT PINJAMAN" → `/loans/new?borrower_id={id}` (pre-fill peminjam)
- Progress bar: Neo Brutalism style (border + fill kuning, tidak ada rounded)

---

## Form Pinjaman Baru (`/loans/new`)

```
┌─ Header ─────────────────────────────────────────────────┐
│  ← Kembali             BUAT PINJAMAN BARU               │
└──────────────────────────────────────────────────────────┘

┌─ Form ────────────────────┐ ┌─ Preview Kalkulasi ────────┐
│  Peminjam *               │ │                            │
│  [Budi Santoso ▼]         │ │  CICILAN PER BULAN         │
│                           │ │  Rp 1.833.333              │
│  Pokok Pinjaman *         │ │                            │
│  [Rp _______________]     │ │  TOTAL YANG HARUS DIBAYAR  │
│                           │ │  Rp 22.000.000             │
│  Bunga per Bulan *        │ │                            │
│  [____] %                 │ │  TOTAL BUNGA               │
│                           │ │  Rp 2.000.000              │
│  Tenor *                  │ │                            │
│  [____] bulan             │ │  ────────────────────────  │
│                           │ │  JADWAL (3 pertama):       │
│  Tanggal Mulai *          │ │  01 Jul  Rp 1.833.333      │
│  [📅 01/07/2025]          │ │  01 Agu  Rp 1.833.333      │
│                           │ │  01 Sep  Rp 1.833.333      │
│  Denda/hari (opsional)    │ │  ... +9 bulan lainnya      │
│  [Rp _______________]     │ │                            │
│                           │ │                            │
│  Catatan                  │ │                            │
│  [___________________]    │ │                            │
│                           │ │                            │
│  [SIMPAN PINJAMAN →]      │ │                            │
└───────────────────────────┘ └────────────────────────────┘
```

- Layout: 2 kolom (form kiri, preview kanan)
- Preview update realtime saat input berubah (tanpa submit)
- Preview card: sticky, tetap terlihat saat scroll form
- Button "SIMPAN": kuning, full width

---

## Detail Pinjaman (`/loans/[id]`)

```
┌─ Header ─────────────────────────────────────────────────┐
│  ← Kembali ke Budi S.                [AKTIF]            │
│  Pinjaman Rp 10.000.000 — 2% — 12 Bulan                │
│  Mulai: 01 Jan 2025                                      │
└──────────────────────────────────────────────────────────┘

┌─ Stats Row ──────────────────────────────────────────────┐
│  [Cicilan/bulan]  [Sudah Bayar]  [Sisa]  [Progress]     │
│  Rp 1.833.333     8 cicilan      4 lagi  ████████░░░     │
└──────────────────────────────────────────────────────────┘

┌─ Link Upload ────────────────────────────────────────────┐
│  Link Upload Bukti Transfer:                             │
│  https://app.com/pay/abc123...  [SALIN LINK]            │
└──────────────────────────────────────────────────────────┘

┌─ Jadwal Cicilan ─────────────────────────────────────────┐
│  #  JATUH TEMPO  NOMINAL      DENDA  STATUS  BUKTI       │
│  1  01 Feb 2025  Rp 1.833.333  -     LUNAS   [Lihat]     │  ← bg hijau muda
│  2  01 Mar 2025  Rp 1.833.333  -     LUNAS   [Lihat]     │
│  3  01 Apr 2025  Rp 1.833.333  -     PENDING [Lihat]     │  ← bg kuning muda
│  4  01 Mei 2025  Rp 1.833.333  Rp50k TELAT   -          │  ← bg merah muda
│  5  01 Jun 2025  Rp 1.833.333  -     BELUM   -          │
└──────────────────────────────────────────────────────────┘
```

**Row color coding di tabel cicilan:**
- LUNAS (paid): background `#E0F7E9` (hijau muda)
- PENDING: background `#FFF3E0` (kuning muda)
- TELAT (overdue): background `#FFE8E8` (merah muda)
- BELUM (unpaid): background default

---

## Halaman Upload Publik (`/pay/[token]`)

**Halaman ini tidak pakai layout sidebar.** Full page, tanpa navbar admin.

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│         LOAN TRACKER                                    │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │                                                  │  │
│  │  Halo, Budi Santoso!                             │  │
│  │  Bayar cicilan ke-4 dari 12                      │  │
│  │                                                  │  │
│  │  Nominal cicilan: Rp 1.833.333                   │  │
│  │  Jatuh tempo: 01 Mei 2025         [TELAT]        │  │
│  │                                                  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Upload Bukti Transfer                           │  │
│  │  ──────────────────────────────────────────────  │  │
│  │  Nominal Transfer *  [Rp ________________]       │  │
│  │  Tanggal Transfer *  [📅 ________________]       │  │
│  │  Bank Pengirim       [____________________]      │  │
│  │  Keterangan          [____________________]      │  │
│  │                                                  │  │
│  │  ┌────────────────────────────────────────────┐ │  │
│  │  │  📎 Drag & drop foto bukti transfer        │ │  │
│  │  │     atau klik untuk pilih file             │ │  │
│  │  │     JPG, PNG, PDF — maks 5MB               │ │  │
│  │  └────────────────────────────────────────────┘ │  │
│  │                                                  │  │
│  │  [KIRIM BUKTI TRANSFER →]                        │  │
│  └──────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Setelah submit sukses:**
```
┌──────────────────────────────────────────────────────┐
│                                                      │
│    ✓                                                 │
│                                                      │
│    Bukti transfer berhasil dikirim!                  │
│                                                      │
│    Kami akan memverifikasi dalam 1x24 jam.           │
│    Terima kasih, Budi!                               │
│                                                      │
└──────────────────────────────────────────────────────┘
```

- Background halaman: `#FFFBF0`
- Token tidak valid / sudah expired → tampilkan halaman error yang jelas

---

## List & Review Pembayaran (`/payments`)

```
┌─ Header ─────────────────────────────────────────────────┐
│  Pembayaran                                             │
└──────────────────────────────────────────────────────────┘

┌─ Filter ─────────────────────────────────────────────────┐
│  [Status: Pending ▼]                                    │
└──────────────────────────────────────────────────────────┘

┌─ Tabel ─────────────────────────────────────────────────┐
│  PEMINJAM    CICILAN  NOMINAL       DIKIRIM    STATUS    │
│  Budi S.     4 / 12  Rp 1.833.333  2j lalu   PENDING   │
│  Sari A.     2 / 6   Rp 850.000    1h lalu   PENDING   │
└──────────────────────────────────────────────────────────┘
```

---

## Review Pembayaran (`/payments/[id]`)

```
┌─ Header ──────────────────────────────────────────────────┐
│  ← Kembali                                               │
│  Review Bukti Transfer                    [PENDING]      │
└───────────────────────────────────────────────────────────┘

┌─ Info Pembayaran ───────┐  ┌─ Preview Bukti ─────────────┐
│  Peminjam: Budi S.      │  │                             │
│  Cicilan ke: 4 dari 12  │  │  [Gambar bukti transfer     │
│  Nominal claim: Rp      │  │   ditampilkan di sini]      │
│    1.833.333            │  │                             │
│  Tanggal transfer:      │  │  [UNDUH FILE]               │
│    30 Mei 2025          │  │                             │
│  Bank: BCA              │  └─────────────────────────────┘
│  Ket: -                 │
│  Upload: 31 Mei, 14:23  │
└─────────────────────────┘

┌─ Actions ─────────────────────────────────────────────────┐
│                                                           │
│  [APPROVE PEMBAYARAN]          [TOLAK]                   │
│  ↑ kuning, shadow brutal       ↑ merah, shadow brutal    │
│                                                           │
└───────────────────────────────────────────────────────────┘
```

- Preview gambar: full width dalam card, dengan border brutal
- Tombol approve dan reject berdampingan
- Klik "Tolak" → modal konfirmasi dengan field alasan (opsional)
- Klik "Approve" → konfirmasi singkat → proses → redirect ke list

---

## Komponen Reusable yang Perlu Dibuat

```
/components
  /ui                        ← dari shadcn (dimodifikasi untuk brutal style)
    Button.tsx
    Input.tsx
    Select.tsx
    Modal.tsx
    Toast.tsx
  /shared
    BrutalCard.tsx           ← card dengan border + shadow brutal
    BrutalTable.tsx          ← tabel dengan header kuning
    StatusBadge.tsx          ← badge status (AKTIF, LUNAS, PENDING, dll)
    CurrencyDisplay.tsx      ← format Rp dengan font mono
    PageHeader.tsx           ← header halaman konsisten
    ConfirmModal.tsx         ← modal konfirmasi dengan 2 tombol
    ProgressBar.tsx          ← progress cicilan (brutal style, no rounded)
    FileUpload.tsx           ← drag & drop upload area
  /dashboard
    MetricCard.tsx
  /loans
    LoanCard.tsx
    InstallmentTable.tsx
    LoanCalculatorPreview.tsx
  /payments
    PaymentCard.tsx
    ProofPreview.tsx
```
