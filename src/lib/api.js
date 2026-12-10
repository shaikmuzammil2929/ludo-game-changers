import { supabase } from './supabase';

/**
 * Fetch all players from Supabase `profiles`, returning null if table is not yet created.
 */
export async function fetchProfilesFromDb() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('win_rate', { ascending: false });
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Fetch all challenges from Supabase `challenges`.
 */
export async function fetchChallengesFromDb() {
  try {
    const { data, error } = await supabase
      .from('challenges')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Fetch all transactions from Supabase `transactions`.
 */
export async function fetchTransactionsFromDb() {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Upsert profile in Supabase `profiles`.
 */
export async function upsertProfileInDb(profile) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile, { onConflict: 'email' })
      .select()
      .single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Update wallet balance for an email in Supabase `profiles`.
 */
export async function updateWalletInDb(email, newBalance) {
  try {
    await supabase
      .from('profiles')
      .update({ wallet_balance: newBalance })
      .eq('email', email);
  } catch {
    // Graceful no-op if schema not yet applied
  }
}

/**
 * Create a new challenge row in Supabase `challenges`.
 */
export async function createChallengeInDb(challenge) {
  try {
    const { data, error } = await supabase
      .from('challenges')
      .insert(challenge)
      .select()
      .single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Update challenge status / screenshot / winner in Supabase `challenges`.
 */
export async function updateChallengeInDb(matchId, patch) {
  try {
    const { data, error } = await supabase
      .from('challenges')
      .update(patch)
      .eq('match_id', matchId)
      .select()
      .single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * Insert a transaction row in Supabase `transactions`.
 */
export async function insertTransactionInDb(txn) {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .insert(txn)
      .select()
      .single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}
