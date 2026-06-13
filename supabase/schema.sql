-- =============================================================================
-- Personal Loan Tracker — Supabase Schema
-- Jalankan seluruh file ini di Supabase SQL Editor
-- =============================================================================

-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists pgcrypto;

-- ============================================================
-- TABLES
-- ============================================================

-- Borrowers (Peminjam)
create table if not exists borrowers (
  id          uuid default gen_random_uuid() primary key,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null,

  name        text not null,
  phone       text,
  bank_name   text,
  bank_account text,
  notes       text,

  status      text default 'active'
    check (status in ('active', 'inactive'))
);

-- Loans (Pinjaman)
create table if not exists loans (
  id              uuid default gen_random_uuid() primary key,
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null,

  borrower_id     uuid not null references borrowers(id) on delete cascade,

  principal       numeric(15,2) not null,
  interest_rate   numeric(5,2) not null,
  tenor_months    int not null,
  start_date      date not null,

  monthly_payment numeric(15,2) not null,
  total_payment   numeric(15,2) not null,
  total_interest  numeric(15,2) not null,

  late_fee_per_day numeric(10,2) default 0,

  interest_type   text default 'monthly_rate'
    check (interest_type in ('monthly_rate', 'flat_percentage')),

  status          text default 'active'
    check (status in ('active', 'completed', 'overdue')),

  upload_token    text unique default encode(gen_random_bytes(16), 'hex'),

  notes           text
);

-- Payments (Bukti Transfer) — harus dibuat sebelum installments karena ada referensi
create table if not exists payments (
  id              uuid default gen_random_uuid() primary key,
  created_at      timestamptz default now() not null,
  updated_at      timestamptz default now() not null,

  loan_id         uuid not null references loans(id) on delete cascade,
  installment_id  uuid,  -- FK ditambah setelah tabel installments dibuat

  amount          numeric(15,2) not null,
  transfer_date   date not null,
  bank_from       text,
  transfer_note   text,

  proof_file_path text,
  proof_file_name text,

  source          text default 'borrower'
    check (source in ('borrower', 'admin')),

  status          text default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_at     timestamptz,
  rejection_reason text
);

-- Installments (Jadwal Cicilan)
create table if not exists installments (
  id              uuid default gen_random_uuid() primary key,
  created_at      timestamptz default now() not null,

  loan_id         uuid not null references loans(id) on delete cascade,

  installment_number int not null,
  due_date        date not null,
  amount          numeric(15,2) not null,
  principal_portion numeric(15,2) not null,
  interest_portion  numeric(15,2) not null,

  status          text default 'unpaid'
    check (status in ('unpaid', 'pending', 'paid', 'overdue')),

  paid_at         timestamptz,
  paid_amount     numeric(15,2),
  late_fee        numeric(10,2) default 0,

  payment_id      uuid references payments(id) on delete set null,

  unique(loan_id, installment_number)
);

-- Tambahkan FK dari payments ke installments
alter table payments
  add constraint payments_installment_id_fkey
  foreign key (installment_id) references installments(id) on delete set null;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table borrowers    enable row level security;
alter table loans        enable row level security;
alter table installments enable row level security;
alter table payments     enable row level security;

-- Authenticated (admin) bisa semua
create policy "Authenticated users only" on borrowers
  for all to authenticated using (true) with check (true);

create policy "Authenticated users only" on loans
  for all to authenticated using (true) with check (true);

create policy "Authenticated users only" on installments
  for all to authenticated using (true) with check (true);

create policy "Authenticated users only" on payments
  for all to authenticated using (true) with check (true);

-- Anon bisa INSERT payments (halaman upload publik)
create policy "Public can insert payments via token" on payments
  for insert to anon with check (true);

-- Anon bisa SELECT loans (untuk validasi token di halaman upload)
create policy "Public can read loans by token" on loans
  for select to anon using (upload_token is not null);

-- Anon bisa SELECT borrowers (untuk tampilkan nama di halaman upload)
create policy "Public can read borrowers for upload page" on borrowers
  for select to anon using (true);

-- Anon bisa SELECT installments (untuk tampilkan info cicilan di halaman upload)
create policy "Public can read installments for upload page" on installments
  for select to anon using (true);

-- ============================================================
-- SUPABASE STORAGE — BUCKET payment-proofs
-- ============================================================

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', false)
on conflict (id) do nothing;

create policy "Admin can read all proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'payment-proofs');

create policy "Public can upload proofs" on storage.objects
  for insert to anon
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = 'uploads'
  );

create policy "Admin can delete proofs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'payment-proofs');

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at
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

-- Mark overdue installments (dipanggil via cron job setiap hari jam 08:00)
create or replace function mark_overdue_installments()
returns void as $$
begin
  update installments
  set status = 'overdue'
  where status = 'unpaid'
    and due_date < current_date;

  update loans
  set status = 'overdue'
  where id in (
    select distinct loan_id from installments where status = 'overdue'
  )
  and status = 'active';
end;
$$ language plpgsql;

-- Approve payment (dipanggil dari API route)
create or replace function approve_payment(
  p_payment_id uuid,
  p_installment_id uuid
)
returns void as $$
begin
  update payments
  set status = 'approved', reviewed_at = now()
  where id = p_payment_id;

  update installments
  set
    status = 'paid',
    paid_at = now(),
    paid_amount = (select amount from payments where id = p_payment_id),
    payment_id = p_payment_id
  where id = p_installment_id;

  -- Jika semua installments sudah paid → selesaikan loan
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

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists idx_loans_borrower_id on loans(borrower_id);
create index if not exists idx_loans_status on loans(status);
create index if not exists idx_loans_upload_token on loans(upload_token);
create index if not exists idx_installments_loan_id on installments(loan_id);
create index if not exists idx_installments_due_date on installments(due_date);
create index if not exists idx_installments_status on installments(status);
create index if not exists idx_payments_loan_id on payments(loan_id);
create index if not exists idx_payments_status on payments(status);

-- ============================================================
-- MIGRATIONS (jalankan jika tabel sudah ada sebelumnya)
-- ============================================================

-- Tambah interest_type ke loans
alter table loans
  add column if not exists interest_type text default 'monthly_rate'
    check (interest_type in ('monthly_rate', 'flat_percentage'));

-- Buat proof_file_path & proof_file_name nullable (untuk admin-recorded payments)
alter table payments
  alter column proof_file_path drop not null;
alter table payments
  alter column proof_file_name drop not null;

-- Tambah source ke payments
alter table payments
  add column if not exists source text default 'borrower'
    check (source in ('borrower', 'admin'));
