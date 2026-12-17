-- Ludo Game Changers — Production Supabase Schema
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/aqkarzpsrfzcfrjjdqpy/sql

-- 1. Profiles (Users, Roles, Wallet Totals, Leaderboard Stats)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique references auth.users(id) on delete cascade,
  player_id text unique not null,
  name text not null,
  full_name text not null,
  email text unique not null,
  wallet_balance numeric(12,2) not null default 0.00 check (wallet_balance >= 0),
  total_earnings numeric(12,2) not null default 0.00,
  total_deposits numeric(12,2) not null default 0.00,
  total_withdrawals numeric(12,2) not null default 0.00,
  games_won integer not null default 0,
  challenges_won integer not null default 0,
  total_games integer not null default 0,
  win_rate integer not null default 0,
  online boolean not null default true,
  status_text text not null default 'Online',
  gender text not null default 'male',
  role text not null default 'player' check (role in ('player', 'admin')),
  last_win_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists total_earnings numeric(12,2) not null default 0.00;
alter table public.profiles add column if not exists total_deposits numeric(12,2) not null default 0.00;
alter table public.profiles add column if not exists total_withdrawals numeric(12,2) not null default 0.00;
alter table public.profiles add column if not exists games_won integer not null default 0;
alter table public.profiles add column if not exists challenges_won integer not null default 0;
alter table public.profiles add column if not exists last_win_at timestamptz;

create index if not exists idx_profiles_leaderboard on public.profiles (games_won desc, total_earnings desc, last_win_at asc);

-- 2. Bank Accounts
create table if not exists public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  account_holder text not null,
  bank_name text not null,
  account_number_last4 text not null,
  account_number_masked text not null,
  ifsc_code text not null,
  account_type text not null default 'Savings' check (account_type in ('Savings', 'Current')),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_bank_accounts_email on public.bank_accounts (user_email);

-- 3. Challenges & Game Results
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  match_id text unique not null,
  challenge_type text not null default 'public' check (challenge_type in ('public', 'individual')),
  creator_name text not null,
  creator_email text not null,
  target_opponent_name text,
  target_opponent_email text,
  opponent_name text,
  opponent_email text,
  match_type text not null default 'Classic Ludo (1 vs 1)',
  room_code text not null,
  stake numeric(12,2) not null check (stake > 0),
  total_amount numeric(12,2) not null,
  creator_payment_status text not null default 'paid',
  opponent_payment_status text not null default 'pending',
  status text not null default 'waiting_opponent',
  winner text,
  winner_email text,
  screenshot_url text,
  remarks text,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  rejected_at timestamptz,
  expires_at timestamptz,
  completed_at timestamptz
);

alter table public.challenges alter column opponent_name drop not null;
alter table public.challenges add column if not exists challenge_type text not null default 'public';
alter table public.challenges add column if not exists target_opponent_name text;
alter table public.challenges add column if not exists target_opponent_email text;
alter table public.challenges add column if not exists opponent_email text;
alter table public.challenges add column if not exists creator_payment_status text not null default 'paid';
alter table public.challenges add column if not exists opponent_payment_status text not null default 'pending';
alter table public.challenges add column if not exists accepted_at timestamptz;
alter table public.challenges add column if not exists rejected_at timestamptz;
alter table public.challenges add column if not exists expires_at timestamptz;
alter table public.challenges add column if not exists winner_email text;
alter table public.challenges add column if not exists remarks text;
alter table public.challenges add column if not exists completed_at timestamptz;
alter table public.challenges drop constraint if exists challenges_status_check;

create index if not exists idx_challenges_status on public.challenges (challenge_type, status, created_at desc);

-- 3b. Challenge Participants
create table if not exists public.challenge_participants (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid references public.challenges(id) on delete cascade,
  match_id text not null,
  user_email text not null,
  user_name text not null,
  participant_role text not null check (participant_role in ('creator', 'opponent')),
  payment_status text not null default 'paid',
  joined_at timestamptz not null default now(),
  unique (match_id, user_email)
);

alter table public.challenge_participants enable row level security;
drop policy if exists "participants_all" on public.challenge_participants;
create policy "participants_all" on public.challenge_participants for all using (true) with check (true);

-- 4. Deposits
create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  deposit_code text unique not null,
  user_email text not null,
  amount numeric(12,2) not null check (amount > 0),
  payment_method text not null default 'UPI',
  gateway_ref text,
  status text not null default 'completed' check (status in ('pending', 'completed', 'failed')),
  created_at timestamptz not null default now()
);

-- 5. Withdrawals
create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  request_id text unique not null,
  user_email text not null,
  user_name text not null,
  bank_account_id uuid references public.bank_accounts(id) on delete set null,
  bank_summary text not null,
  amount numeric(12,2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'processing', 'completed', 'rejected')),
  txn_id text,
  payment_proof_url text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists idx_withdrawals_email on public.withdrawals (user_email, created_at desc);

-- 6. Transactions Ledger
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  txn_code text unique not null,
  user_email text not null,
  title text not null,
  category text not null default 'game' check (category in ('deposit', 'withdrawal', 'game', 'earning', 'refund')),
  amount numeric(12,2) not null check (amount > 0),
  type text not null check (type in ('credit', 'debit')),
  status text not null default 'Completed',
  proof_url text,
  created_at timestamptz not null default now()
);

alter table public.transactions add column if not exists category text not null default 'game';
alter table public.transactions add column if not exists proof_url text;

create index if not exists idx_transactions_email on public.transactions (user_email, created_at desc);

-- 7. Enable RLS
alter table public.profiles enable row level security;
alter table public.bank_accounts enable row level security;
alter table public.challenges enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.transactions enable row level security;

-- Policies (re-runnable safely)
drop policy if exists "profiles_all" on public.profiles;
create policy "profiles_all" on public.profiles for all using (true) with check (true);

drop policy if exists "bank_accounts_all" on public.bank_accounts;
create policy "bank_accounts_all" on public.bank_accounts for all using (true) with check (true);

drop policy if exists "challenges_all" on public.challenges;
create policy "challenges_all" on public.challenges for all using (true) with check (true);

drop policy if exists "deposits_all" on public.deposits;
create policy "deposits_all" on public.deposits for all using (true) with check (true);

drop policy if exists "withdrawals_all" on public.withdrawals;
create policy "withdrawals_all" on public.withdrawals for all using (true) with check (true);

drop policy if exists "transactions_all" on public.transactions;
create policy "transactions_all" on public.transactions for all using (true) with check (true);

-- 8. OTP Verifications (for Nodemailer SMTP OTP)
create table if not exists public.otp_verifications (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  otp_hash text not null,
  purpose text not null default 'signup' check (purpose in ('signup', 'reset')),
  attempts integer not null default 0,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_otp_email on public.otp_verifications (email, created_at desc);

alter table public.otp_verifications enable row level security;
drop policy if exists "otp_all" on public.otp_verifications;
create policy "otp_all" on public.otp_verifications for all using (true) with check (true);

-- 9. Password Reset Tokens
create table if not exists public.password_resets (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  token_hash text unique not null,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_resets_token on public.password_resets (token_hash);

alter table public.password_resets enable row level security;
drop policy if exists "resets_all" on public.password_resets;
create policy "resets_all" on public.password_resets for all using (true) with check (true);

-- 10. Grant schema & table permissions to anon and authenticated roles
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
