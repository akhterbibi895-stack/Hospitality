-- Naveed Clinic Gunjial — ClinicMate AI
-- Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- Run this SQL in Supabase SQL Editor after creating your project.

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

create table if not exists public.clinic_settings (
  id integer primary key default 1 check (id = 1),
  clinic_name text not null default 'Naveed Clinic Gunjial',
  doctor_name text not null default 'Dr. Naveed',
  doctor_qualification text not null default 'AM Doctor',
  timings text not null default '',
  consultation_fee numeric not null default 0,
  phone text not null default '',
  whatsapp text not null default '',
  address text not null default 'Gunjial',
  maps_link text not null default '',
  logo_url text not null default '',
  hero_image_url text not null default '',
  doctor_photo_url text not null default '',
  updated_at timestamptz default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  token_number text not null,
  patient_id uuid references public.profiles(id) on delete set null,
  patient_name text not null,
  phone text not null,
  patient_email text,
  appointment_date date not null,
  preferred_time text not null,
  visit_type text not null,
  fee numeric not null default 0,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Waiting', 'Serving', 'Completed', 'Cancelled')),
  notes text not null default '',
  created_at timestamptz default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.profiles(id) on delete set null,
  patient_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz default now()
);

create table if not exists public.home_visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.profiles(id) on delete set null,
  patient_name text not null,
  phone text not null,
  address text not null,
  area text not null,
  preferred_date date not null,
  notes text default '',
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'Completed', 'Cancelled')),
  created_at timestamptz default now()
);

create table if not exists public.fee_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.profiles(id) on delete set null,
  visit_date date not null,
  token_number text not null,
  patient_name text not null,
  amount numeric not null default 0,
  payment_status text not null default 'Pending' check (payment_status in ('Paid', 'Pending', 'Waived')),
  created_at timestamptz default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  target_role text not null default 'patient' check (target_role in ('patient', 'admin', 'all')),
  category text not null,
  title_en text not null,
  title_ur text not null,
  message_en text not null,
  message_ur text not null,
  is_read boolean not null default false,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.clinic_settings enable row level security;
alter table public.appointments enable row level security;
alter table public.reviews enable row level security;
alter table public.home_visits enable row level security;
alter table public.fee_records enable row level security;
alter table public.notifications enable row level security;

-- Helper function: check if current authenticated user is an admin
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS Policies
create policy "Public read clinic settings" on public.clinic_settings for select using (true);
create policy "Admin update clinic settings" on public.clinic_settings for all using (public.is_admin());

create policy "Users view own profile or admin views all" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "Users update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy "Patients view own appointments or admin all" on public.appointments
  for select using (patient_id = auth.uid() or public.is_admin());
create policy "Anyone can book appointment" on public.appointments
  for insert with check (true);
create policy "Admin updates appointments" on public.appointments
  for update using (public.is_admin() or (patient_id = auth.uid() and status = 'Cancelled'));

create policy "Public read approved reviews" on public.reviews
  for select using (status = 'Approved' or patient_id = auth.uid() or public.is_admin());
create policy "Authenticated submit review" on public.reviews
  for insert with check (true);
create policy "Admin manage reviews" on public.reviews
  for update using (public.is_admin());

create policy "Patients view own home visits" on public.home_visits
  for select using (patient_id = auth.uid() or public.is_admin());
create policy "Create home visit" on public.home_visits
  for insert with check (true);
create policy "Admin update home visits" on public.home_visits
  for update using (public.is_admin());

create policy "Patients view own fees" on public.fee_records
  for select using (patient_id = auth.uid() or public.is_admin());
create policy "Admin manage fees" on public.fee_records
  for all using (public.is_admin());

create policy "Users view own notifications" on public.notifications
  for select using (user_id = auth.uid() or target_role = 'all' or (target_role = 'admin' and public.is_admin()));
create policy "Users update own notifications read status" on public.notifications
  for update using (user_id = auth.uid() or (target_role = 'admin' and public.is_admin()));
