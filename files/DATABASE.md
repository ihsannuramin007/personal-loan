# Database Schema — Supabase

Semua tabel menggunakan Supabase (PostgreSQL). Row Level Security (RLS) aktif di semua tabel.

---

## Tabel

### `borrowers` — Data Peminjam

```sql
create table borrowers (
  id          uuid default gen_random_uuid() primary key,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null,

  name        text not null,
  phone       text,                    -- nomor HP / WhatsApp
  bank_name   text,                    -- nama bank (BCA, Mandiri, dll)
  bank_account text,                   -- nomor rekening
  notes       text,                    -- catatan tambahan

  status      text default 'active'    -- 'active' | 'inactive'
    check (status in ('active', 'inactive'))
);
```

---

### `loans` — Data Pinjaman

```sql
create table loans (
  id              uuid default gen_random_uuid() primary key,
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null,

  borrower_id     uuid not null references borrowers(id) on delete cascade,

  -- Detail pinjaman
  principal       numeric(15,2) not null,   -- pokok pinjaman (Rp)
  interest_rate   numeric(5,2) not null,    -- bunga per bulan (%) — bunga flat
  tenor_months    int not null,             -- jumlah bulan cicilan
  start_date      date not null,            -- tanggal mulai cicilan pertama

  -- Kalkulasi (di-generate saat create, disimpan untuk reference)
  monthly_payment numeric(15,2) not null,   -- cicilan per bulan
  total_payment   numeric(15,2) not null,   -- total yang harus dibayar
  total_interest  numeric(15,2) not null,   -- total bunga

  -- Denda
  late_fee_per_day numeric(10,2) default 0, -- denda per hari keterlambatan (Rp)

  -- Status
  status          text default 'active'
    check (status in ('active', 'completed', 'overdue')),

  -- Token untuk halaman upload publik (tanpa login)
  upload_token    text unique default encode(gen_random_bytes(16), 'hex'),

  notes           text
);
```

**Formula cicilan (bunga flat):**
```
monthly_interest = principal * (interest_rate / 100)
monthly_principal = principal / tenor_months
monthly_payment = monthly_principal + monthly_interest
total_payment = monthly_payment * tenor_months
total_interest = monthly_interest * tenor_months
```

---

### `installments` — Jadwal Cicilan

Di-generate otomatis saat pinjaman dibuat. Satu row per bulan.

```sql
create table installments (
  id              uuid default gen_random_uuid() primary key,
  created_at      timestamptz default now() not null,

  loan_id         uuid not null references loans(id) on delete cascade,

  -- Detail cicilan
  installment_number int not null,          -- urutan ke-1, ke-2, dst
  due_date        date not null,            -- tanggal jatuh tempo
  amount          numeric(15,2) not null,   -- nominal cicilan (tanpa denda)
  principal_portion numeric(15,2) not null, -- porsi pokok
  interest_portion  numeric(15,2) not null, -- porsi bunga

  -- Status
  status          text default 'unpaid'
    check (status in ('unpaid', 'pending', 'paid', 'overdue')),

  -- Setelah dibayar
  paid_at         timestamptz,
  paid_amount     numeric(15,2),            -- termasuk denda jika ada
  late_fee        numeric(10,2) default 0,  -- denda yang dikenakan

  -- Relasi ke payment (diisi setelah approve)
  payment_id      uuid references payments(id) on delete set null,

  unique(loan_id, installment_number)
);
```

**Status flow:**
```
unpaid → pending (setelah peminjam upload bukti)
pending → paid (setelah admin approve)
pending → unpaid (setelah admin reject)
unpaid → overdue (via cron job setelah due_date lewat)
```

---

### `payments` — Bukti Pembayaran

```sql
create table payments (
  id              uuid default gen_random_uuid() primary key,
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null,

  loan_id         uuid not null references loans(id) on delete cascade,
  installment_id  uuid references installments(id) on delete set null,

  -- Upload info
  amount          numeric(15,2) not null,   -- nominal yang diklaim peminjam
  transfer_date   date not null,            -- tanggal transfer (dari peminjam)
  bank_from       text,                     -- bank pengirim
  transfer_note   text,                     -- keterangan dari peminjam

  -- File bukti
  proof_file_path text not null,            -- path di Supabase Storage
  proof_file_name text not null,            -- nama file asli

  -- Review
  status          text default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_at     timestamptz,
  rejection_reason text                     -- alasan reject (opsional)
);
```

---

## Relasi Antar Tabel

```
borrowers (1) ──── (N) loans
loans     (1) ──── (N) installments
loans     (1) ──── (N) payments
payments  (N) ──── (1) installments   ← setelah approved
```

---

## Row Level Security (RLS)

Karena ini aplikasi single-user (hanya admin yang login), RLS-nya simpel:

```sql
-- Enable RLS di semua tabel
alter table borrowers    enable row level security;
alter table loans        enable row level security;
alter table installments enable row level security;
alter table payments     enable row level security;

-- Policy: hanya authenticated user yang bisa akses semua data
create policy "Authenticated users only"
  on borrowers for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users only"
  on loans for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users only"
  on installments for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users only"
  on payments for all
  to authenticated
  using (true)
  with check (true);

-- Policy khusus: anon bisa INSERT payments (untuk halaman upload publik)
-- Validasi via upload_token dilakukan di application layer (API route)
create policy "Public can insert payments via token"
  on payments for insert
  to anon
  with check (true);

-- Anon bisa baca loans (untuk halaman upload, hanya field yang perlu)
create policy "Public can read loans by token"
  on loans for select
  to anon
  using (upload_token is not null);
```

---

## Supabase Storage

### Bucket: `payment-proofs`

```sql
-- Buat bucket
insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false);

-- Policy: authenticated bisa read semua
create policy "Admin can read all proofs"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'payment-proofs');

-- Policy: anon bisa upload (untuk halaman publik)
create policy "Public can upload proofs"
  on storage.objects for insert
  to anon
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = 'uploads'
  );

-- Policy: authenticated bisa hapus
create policy "Admin can delete proofs"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'payment-proofs');
```

**Struktur path file:**
```
payment-proofs/
  uploads/
    {loan_id}/
      {payment_id}_{timestamp}.jpg
```

---

## Database Functions

### Auto-update `updated_at`

```sql
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_borrowers_updated_at
  before update on borrowers
  for each row execute function update_updated_at();

create trigger update_loans_updated_at
  before update on loans
  for each row execute function update_updated_at();

create trigger update_payments_updated_at
  before update on payments
  for each row execute function update_updated_at();
```

### Auto-update loan status ke `overdue`

```sql
-- Dipanggil via Vercel Cron Job setiap hari jam 08:00
create or replace function mark_overdue_installments()
returns void as $$
begin
  -- Mark installments yang sudah lewat jatuh tempo
  update installments
  set status = 'overdue'
  where status = 'unpaid'
    and due_date < current_date;

  -- Mark loans yang punya installment overdue
  update loans
  set status = 'overdue'
  where id in (
    select distinct loan_id from installments where status = 'overdue'
  )
  and status = 'active';
end;
$$ language plpgsql;
```

### Approve payment

```sql
-- Dipanggil dari API route saat admin approve
create or replace function approve_payment(
  p_payment_id uuid,
  p_installment_id uuid
)
returns void as $$
begin
  -- Update payment status
  update payments
  set status = 'approved', reviewed_at = now()
  where id = p_payment_id;

  -- Update installment status
  update installments
  set
    status = 'paid',
    paid_at = now(),
    paid_amount = (select amount from payments where id = p_payment_id),
    payment_id = p_payment_id
  where id = p_installment_id;

  -- Cek apakah semua installments sudah paid → update loan status
  update loans
  set status = 'completed'
  where id = (select loan_id from installments where id = p_installment_id)
    and not exists (
      select 1 from installments
      where loan_id = (select loan_id from installments where id = p_installment_id)
        and status not in ('paid')
    );
end;
$$ language plpgsql security definer;
```

---

## Indexes

```sql
create index idx_loans_borrower_id on loans(borrower_id);
create index idx_loans_status on loans(status);
create index idx_loans_upload_token on loans(upload_token);
create index idx_installments_loan_id on installments(loan_id);
create index idx_installments_due_date on installments(due_date);
create index idx_installments_status on installments(status);
create index idx_payments_loan_id on payments(loan_id);
create index idx_payments_status on payments(status);
```

---

## TypeScript Types

```typescript
// /types/index.ts

export type BorrowerStatus = 'active' | 'inactive'
export type LoanStatus = 'active' | 'completed' | 'overdue'
export type InstallmentStatus = 'unpaid' | 'pending' | 'paid' | 'overdue'
export type PaymentStatus = 'pending' | 'approved' | 'rejected'

export interface Borrower {
  id: string
  created_at: string
  updated_at: string
  name: string
  phone: string | null
  bank_name: string | null
  bank_account: string | null
  notes: string | null
  status: BorrowerStatus
}

export interface Loan {
  id: string
  created_at: string
  updated_at: string
  borrower_id: string
  principal: number
  interest_rate: number
  tenor_months: number
  start_date: string
  monthly_payment: number
  total_payment: number
  total_interest: number
  late_fee_per_day: number
  status: LoanStatus
  upload_token: string
  notes: string | null
  borrower?: Borrower
}

export interface Installment {
  id: string
  created_at: string
  loan_id: string
  installment_number: number
  due_date: string
  amount: number
  principal_portion: number
  interest_portion: number
  status: InstallmentStatus
  paid_at: string | null
  paid_amount: number | null
  late_fee: number
  payment_id: string | null
}

export interface Payment {
  id: string
  created_at: string
  updated_at: string
  loan_id: string
  installment_id: string | null
  amount: number
  transfer_date: string
  bank_from: string | null
  transfer_note: string | null
  proof_file_path: string
  proof_file_name: string
  status: PaymentStatus
  reviewed_at: string | null
  rejection_reason: string | null
  loan?: Loan
  installment?: Installment
}
```
