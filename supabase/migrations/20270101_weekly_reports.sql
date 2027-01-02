-- Naveed Clinic Gunjial — Clinic 3 Migration
-- Purpose: Add public.profiles (if missing), public.is_admin() helper,
--          and public.weekly_reports with strict RLS + delivery_status for n8n.
-- Notes:
--   - Does NOT modify or delete existing rows in public.appointments.
--   - Does NOT make patient data publicly readable.
--   - Replace YOUR_ADMIN_EMAIL below (or run the final INSERT separately)
--     after creating the doctor/admin account in Supabase Auth.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  patient_code text unique,
  full_name text not null,
  email text not null,
  phone text not null default '',
  role text not null default 'patient' check (role in ('patient', 'admin')),
  age integer,
  gender text,
  address text,
  blood_group text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "Users view own profile or admin views all" on public.profiles;
create policy "Users view own profile or admin views all" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "Users insert own patient profile" on public.profiles;
create policy "Users insert own patient profile" on public.profiles
  for insert with check (id = auth.uid() and role = 'patient');

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = (select role from public.profiles where id = auth.uid())
  );

-- Weekly patient progress reports with doctor approval & n8n delivery tracking
create table if not exists public.weekly_reports (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete set null,
  patient_id uuid references public.profiles(id) on delete set null,
  patient_name text not null,
  phone text not null default '',
  patient_email text,
  week_start date not null,
  week_end date not null,
  summary text not null,
  notes text not null default '',
  approval_status text not null default 'Pending Approval'
    check (approval_status in ('Pending Approval', 'Approved', 'Rejected')),
  delivery_status text not null default 'Not Sent'
    check (delivery_status in ('Not Sent', 'Queued', 'Sent', 'Failed')),
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  constraint weekly_reports_valid_date_range check (week_end >= week_start)
);

create index if not exists idx_weekly_reports_n8n_queue
  on public.weekly_reports (approval_status, delivery_status, created_at desc);

alter table public.weekly_reports enable row level security;

drop policy if exists "Admin manage weekly reports" on public.weekly_reports;
create policy "Admin manage weekly reports" on public.weekly_reports
  for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Patients view own approved weekly reports" on public.weekly_reports;
create policy "Patients view own approved weekly reports" on public.weekly_reports
  for select
  using (patient_id = auth.uid() and approval_status = 'Approved');

-- Optional step after creating the admin user in Authentication -> Users:
-- insert into public.profiles (id, full_name, email, role)
-- select id, 'Dr. Naveed', email, 'admin'
-- from auth.users
-- where email = 'YOUR_ADMIN_EMAIL'
-- on conflict (id) do update set role = 'admin';
