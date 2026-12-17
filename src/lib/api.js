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
  let { data, error } = await supabase
    .from('challenges')
    .insert(challenge)
    .select()
    .single();

  if (error) {
    // Fallback if new columns or nullable opponent_name haven't been migrated in Supabase yet
    const fallbackPayload = {
      match_id: challenge.match_id,
      creator_name: challenge.creator_name,
      creator_email: challenge.creator_email,
      opponent_name: challenge.opponent_name ?? '',
      opponent_email: challenge.opponent_email ?? null,
      match_type: challenge.match_type,
      room_code: challenge.room_code,
      stake: challenge.stake,
      total_amount: challenge.total_amount,
      status: challenge.status,
    };
    const retry = await supabase
      .from('challenges')
      .insert(fallbackPayload)
      .select()
      .single();
    if (retry.error) throw retry.error;
    data = retry.data;
  }

  try {
    await supabase
      .from('challenge_participants')
      .upsert(
        {
          challenge_id: data.id,
          match_id: data.match_id,
          user_email: data.creator_email,
          user_name: data.creator_name,
          participant_role: 'creator',
          payment_status: 'paid',
        },
        { onConflict: 'match_id,user_email' }
      );
  } catch {
    // Non-blocking if challenge_participants table is not yet created
  }

  return data;
}

export async function acceptChallengeAtomically({
  matchId,
  opponentEmail,
  opponentName,
  isIndividual = false,
}) {
  let query = supabase
    .from('challenges')
    .update({
      opponent_name: opponentName,
      opponent_email: opponentEmail,
      opponent_payment_status: 'paid',
      status: 'ready_to_play',
      accepted_at: new Date().toISOString(),
    })
    .eq('match_id', matchId)
    .eq('status', 'waiting_opponent');

  if (isIndividual) {
    query = query.eq('target_opponent_email', opponentEmail);
  } else {
    query = query.is('opponent_email', null);
  }

  let { data, error } = await query.select().maybeSingle();

  if (error) {
    let retryQuery = supabase
      .from('challenges')
      .update({
        opponent_name: opponentName,
        opponent_email: opponentEmail,
        status: 'ready_to_play',
      })
      .eq('match_id', matchId)
      .eq('status', 'waiting_opponent');

    if (isIndividual) {
      retryQuery = retryQuery.eq('target_opponent_email', opponentEmail);
    } else {
      retryQuery = retryQuery.is('opponent_email', null);
    }

    const retry = await retryQuery.select().maybeSingle();
    if (retry.error) throw retry.error;
    data = retry.data;
  }

  if (!data) {
    throw new Error(
      isIndividual
        ? 'This individual challenge is not assigned to you or is no longer pending.'
        : 'This challenge was already accepted or is no longer available.'
    );
  }

  try {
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
  } catch {
    // Non-blocking
  }

  return data;
}

export async function rejectIndividualChallenge({ matchId, opponentEmail }) {
  let { data, error } = await supabase
    .from('challenges')
    .update({
      status: 'rejected',
      rejected_at: new Date().toISOString(),
    })
    .eq('match_id', matchId)
    .eq('status', 'waiting_opponent')
    .eq('target_opponent_email', opponentEmail)
    .select()
    .maybeSingle();

  if (error) {
    const retry = await supabase
      .from('challenges')
      .update({ status: 'rejected' })
      .eq('match_id', matchId)
      .eq('status', 'waiting_opponent')
      .eq('target_opponent_email', opponentEmail)
      .select()
      .maybeSingle();
    if (retry.error) throw retry.error;
    data = retry.data;
  }

  if (!data) {
    throw new Error('Unable to reject challenge or unauthorized.');
  }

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
