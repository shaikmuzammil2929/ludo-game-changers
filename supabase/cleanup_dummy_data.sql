-- Safe cleanup of previous dummy/demo records without touching schemas, auth, or real admins.
-- Run this once in Supabase SQL Editor if you previously ran the old seeded SQL.

delete from public.transactions
where txn_code in ('TXN-9041', 'TXN-9040', 'TXN-9039', 'TXN-9038');

delete from public.challenges
where match_id in ('#10244', '#10239', '#10231');

delete from public.profiles
where email in (
  'aakash@ludogamechangers.com',
  'priya@ludogamechangers.com',
  'rahul@ludogamechangers.com',
  'neha@ludogamechangers.com',
  'vikram@ludogamechangers.com'
)
and role <> 'admin';
