import { supabase } from './supabase';

export async function fetchProfilesFromDb() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('games_won', { ascending: false })
    .order('total_earnings', { ascending: false })
    .order('last_win_at', { ascending: true, nullsFirst: false });
  if (error) return [];
  return data || [];
}

export async function fetchProfileByEmail(email) {
  if (!email) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .maybeSingle();
  if (error) return null;
  return data;
}

export async function upsertProfileInDb(profile) {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'email' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProfileStatsInDb(email, patch) {
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('email', email)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchChallengesFromDb() {
  const { data, error } = await supabase
    .from('challenges')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return [];
  return data || [];
}

export async function createChallengeInDb(challenge) {
  const { data, error } = await supabase
    .from('challenges')
    .insert(challenge)
    .select()
    .single();
  if (error) throw error;

  await supabase
    .from('challenge_participants')
    .upsert(
      {
        challenge_id: data.id,
        match_id: data.match_id,
        user_email: data.creator_email,
        user_name: data.creator_name,
        participant_role: 'creator',
        payment_status: data.creator_payment_status || 'paid',
      },
      { onConflict: 'match_id,user_email' }
    );

  return data;
}

export async function acceptChallengeAtomically({ matchId, opponentEmail, opponentName }) {
  const { data, error } = await supabase
    .from('challenges')
    .update({
      opponent_name: opponentName,
      opponent_email: opponentEmail,
      opponent_payment_status: 'paid',
      status: 'ready_to_play',
      accepted_at: new Date().toISOString(),
    })
    .eq('match_id', matchId)
    .eq('status', 'waiting_opponent')
    .is('opponent_email', null)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error('This challenge was already accepted or is no longer available.');
  }

  await supabase
    .from('challenge_participants')
    .upsert(
      {
        challenge_id: data.id,
        match_id: data.match_id,
        user_email: opponentEmail,
        user_name: opponentName,
        participant_role: 'opponent',
        payment_status: 'paid',
      },
      { onConflict: 'match_id,user_email' }
    );

  return data;
}

export async function updateChallengeInDb(matchId, patch) {
  const { data, error } = await supabase
    .from('challenges')
    .update(patch)
    .eq('match_id', matchId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchBankAccountsFromDb(email) {
  let query = supabase
    .from('bank_accounts')
    .select('*')
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  if (email) {
    query = query.eq('user_email', email);
  }
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

export async function addBankAccountInDb(account) {
  if (account.is_default) {
    await supabase
      .from('bank_accounts')
      .update({ is_default: false })
      .eq('user_email', account.user_email);
  }
  const { data, error } = await supabase
    .from('bank_accounts')
    .insert(account)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function setDefaultBankAccountInDb(id, userEmail) {
  await supabase
    .from('bank_accounts')
    .update({ is_default: false })
    .eq('user_email', userEmail);
  const { data, error } = await supabase
    .from('bank_accounts')
    .update({ is_default: true })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBankAccountInDb(id) {
  const { error } = await supabase.from('bank_accounts').delete().eq('id', id);
  if (error) throw error;
}

export async function fetchWithdrawalsFromDb(email = null) {
  let query = supabase
    .from('withdrawals')
    .select('*')
    .order('created_at', { ascending: false });
  if (email) {
    query = query.eq('user_email', email);
  }
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

export async function createWithdrawalInDb(withdrawal) {
  const { data, error } = await supabase
    .from('withdrawals')
    .insert(withdrawal)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateWithdrawalInDb(requestId, patch) {
  const { data, error } = await supabase
    .from('withdrawals')
    .update(patch)
    .eq('request_id', requestId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchDepositsFromDb(email = null) {
  let query = supabase
    .from('deposits')
    .select('*')
    .order('created_at', { ascending: false });
  if (email) {
    query = query.eq('user_email', email);
  }
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

export async function createDepositInDb(deposit) {
  const { data, error } = await supabase
    .from('deposits')
    .insert(deposit)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchTransactionsFromDb(email = null) {
  let query = supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false });
  if (email) {
    query = query.eq('user_email', email);
  }
  const { data, error } = await query;
  if (error) return [];
  return data || [];
}

export async function insertTransactionInDb(txn) {
  const { data, error } = await supabase
    .from('transactions')
    .insert(txn)
    .select()
    .single();
  if (error) throw error;
  return data;
}
