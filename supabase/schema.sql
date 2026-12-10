-- Ludo Game Changers — Supabase Schema
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/aqkarzpsrfzcfrjjdqpy/sql

-- 1. Profiles table
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique references auth.users(id) on delete cascade,
  player_id text unique not null,
  name text not null,
  full_name text not null,
  email text unique not null,
  wallet_balance numeric(12,2) not null default 2450.00,
  win_rate integer not null default 75,
  total_games integer not null default 0,
  online boolean not null default true,
  status_text text not null default 'Online',
  gender text not null default 'male',
  role text not null default 'player',
  created_at timestamptz not null default now()
);

-- 2. Challenges / Matches table
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  match_id text unique not null,
  creator_name text not null,
  creator_email text not null,
  opponent_name text not null,
  match_type text not null default 'Classic Ludo (1 vs 1)',
  room_code text,
  stake numeric(12,2) not null,
  total_amount numeric(12,2) not null,
  status text not null default 'pending_payment', -- pending_payment | confirmed | under_review | verified | rejected
  winner text,
  screenshot_url text,
  created_at timestamptz not null default now()
);

-- 3. Transactions table
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  txn_code text unique not null,
  user_email text not null,
  title text not null,
  amount numeric(12,2) not null,
  type text not null check (type in ('credit', 'debit')),
  status text not null default 'Completed',
  created_at timestamptz not null default now()
);

-- Enable RLS with open policies for demo/app functionality (tighten for production)
alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.transactions enable row level security;

create policy "Allow public read profiles" on public.profiles for select using (true);
create policy "Allow public insert profiles" on public.profiles for insert with check (true);
create policy "Allow public update profiles" on public.profiles for update using (true);

create policy "Allow public read challenges" on public.challenges for select using (true);
create policy "Allow public insert challenges" on public.challenges for insert with check (true);
create policy "Allow public update challenges" on public.challenges for update using (true);

create policy "Allow public read transactions" on public.transactions for select using (true);
create policy "Allow public insert transactions" on public.transactions for insert with check (true);

-- Seed initial players
insert into public.profiles (player_id, name, full_name, email, wallet_balance, win_rate, total_games, online, status_text, gender, role)
values
  ('LGC-8842', 'Muzammil', 'Muzammil Shaik', 'muzammil@ludogamechangers.com', 2450.00, 76, 312, true, 'Online', 'male', 'admin'),
  ('LGC-101', 'Aakash Verma', 'Aakash Verma', 'aakash@ludogamechangers.com', 1850.00, 78, 642, true, 'Online', 'male', 'player'),
  ('LGC-102', 'Priya Sharma', 'Priya Sharma', 'priya@ludogamechangers.com', 3120.00, 72, 510, true, 'Online', 'female', 'player'),
  ('LGC-103', 'Rahul Singh', 'Rahul Singh', 'rahul@ludogamechangers.com', 1420.00, 70, 489, true, 'Online', 'male', 'player'),
  ('LGC-104', 'Neha Patel', 'Neha Patel', 'neha@ludogamechangers.com', 960.00, 68, 421, false, 'Last seen 5 min ago', 'female', 'player'),
  ('LGC-105', 'Vikram Reddy', 'Vikram Reddy', 'vikram@ludogamechangers.com', 2210.00, 65, 397, false, 'Last seen 10 min ago', 'male', 'player')
on conflict (email) do nothing;

-- Seed initial challenges
insert into public.challenges (match_id, creator_name, creator_email, opponent_name, match_type, room_code, stake, total_amount, status, winner)
values
  ('#10244', 'Muzammil', 'muzammil@ludogamechangers.com', 'Rahul Singh', 'Classic Ludo (1 vs 1)', 'LGC-842910', 100.00, 200.00, 'verified', 'Muzammil'),
  ('#10239', 'Muzammil', 'muzammil@ludogamechangers.com', 'Aakash Verma', 'Quick Ludo (1 vs 1)', 'LGC-519204', 50.00, 100.00, 'verified', 'Aakash Verma'),
  ('#10231', 'Muzammil', 'muzammil@ludogamechangers.com', 'Neha Patel', 'Classic Ludo (1 vs 1)', 'LGC-330192', 250.00, 500.00, 'verified', 'Muzammil')
on conflict (match_id) do nothing;

-- Seed initial transactions
insert into public.transactions (txn_code, user_email, title, amount, type, status)
values
  ('TXN-9041', 'muzammil@ludogamechangers.com', 'Match #10244 Won (vs Rahul)', 200.00, 'credit', 'Completed'),
  ('TXN-9040', 'muzammil@ludogamechangers.com', 'Challenge Entry #10244', 100.00, 'debit', 'Completed'),
  ('TXN-9039', 'muzammil@ludogamechangers.com', 'Wallet Top-up via UPI', 1000.00, 'credit', 'Completed'),
  ('TXN-9038', 'muzammil@ludogamechangers.com', 'Bank Withdrawal', 500.00, 'debit', 'Completed')
on conflict (txn_code) do nothing;
