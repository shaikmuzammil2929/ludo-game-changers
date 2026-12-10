import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://aqkarzpsrfzcfrjjdqpy.supabase.co';

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxa2FyenBzcmZ6Y2ZyampkcXB5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4Njc0MTcsImV4cCI6MjExMjQ0MzQxN30.hqEzFWxvS_dN0LlgiFW8zXP-K3ngaWzqIG1qN70YPdU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
