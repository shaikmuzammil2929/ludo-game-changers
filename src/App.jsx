import React, { useCallback, useEffect, useState } from 'react';
import { MobileShell } from './components/MobileShell';
import { BottomNav } from './components/LudoDecor';
import { EMPTY_USER } from './data/mockData';
import { supabase } from './lib/supabase';
import {
  acceptChallengeAtomically,
  addBankAccountInDb,
  createChallengeInDb,
  createWithdrawalInDb,
  deleteBankAccountInDb,
  fetchBankAccountsFromDb,
  fetchChallengesFromDb,
  fetchProfileByEmail,
  fetchProfilesFromDb,
  fetchTransactionsFromDb,
  fetchWithdrawalsFromDb,
  insertTransactionInDb,
  rejectIndividualChallenge,
  setDefaultBankAccountInDb,
  updateChallengeInDb,
  updateProfileStatsInDb,
  updateWithdrawalInDb,
  upsertProfileInDb,
} from './lib/api';

import { SplashScreen } from './screens/SplashScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { ResetPasswordScreen } from './screens/ResetPasswordScreen';
import { HomeScreen } from './screens/HomeScreen';
import { FindPlayersScreen } from './screens/FindPlayersScreen';
import { ChallengeRoomScreen } from './screens/ChallengeRoomScreen';
import { CreateChallengeScreen } from './screens/CreateChallengeScreen';
import { ChallengeRequestScreen } from './screens/ChallengeRequestScreen';
import { GameConfirmationScreen } from './screens/GameConfirmationScreen';
import { MatchProgressScreen } from './screens/MatchProgressScreen';
import { UploadScreenshotScreen } from './screens/UploadScreenshotScreen';
import { AdminVerificationScreen } from './screens/AdminVerificationScreen';
import { ResultVerificationScreen } from './screens/ResultVerificationScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { AvailableChallengesScreen } from './screens/AvailableChallengesScreen';
import { ChallengeCreatedScreen } from './screens/ChallengeCreatedScreen';
import { AdminPanelScreen } from './screens/AdminPanelScreen';
import {
  MyMatchesScreen,
  ProfileScreen,
  WalletScreen,
} from './screens/WalletAndExtraScreens';

const AUTH_SCREENS = new Set(['splash', 'login', 'register', 'reset-password']);

function getInitialScreen() {
  if (typeof window === 'undefined') return 'splash';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  if (
    params.get('reset_token') ||
    hash.includes('reset-password') ||
    hash.includes('type=recovery')
  ) {
    return 'reset-password';
  }
  if (
    path.includes('/admin') ||
    hash.includes('admin') ||
    params.get('page') === 'admin'
  ) {
    return 'admin-panel';
  }
  return 'splash';
}

function mapDbProfileToUser(p) {
  return {
    id: p.player_id,
    playerId: p.player_id,
    name: p.name,
    fullName: p.full_name,
    email: p.email,
    walletBalance: Number(p.wallet_balance || 0),
    totalEarnings: Number(p.total_earnings || 0),
    totalDeposits: Number(p.total_deposits || 0),
    totalWithdrawals: Number(p.total_withdrawals || 0),
    gamesWon: Number(p.games_won || 0),
    challengesWon: Number(p.challenges_won || 0),
    totalGames: Number(p.total_games || 0),
    winRate: Number(p.win_rate || 0),
    online: Boolean(p.online),
    statusText: p.status_text || (p.online ? 'Online' : 'Offline'),
    gender: p.gender || 'male',
    role: p.role || 'player',
    lastWinAt: p.last_win_at,
    avatarBg: p.gender === 'female' ? 'from-pink-500 to-purple-600' : 'from-blue-500 to-indigo-600',
    initials: (p.name || 'PL').slice(0, 2).toUpperCase(),
  };
}

export default function App() {
  const [screen, setScreen] = useState(getInitialScreen);
  const [user, setUser] = useState(EMPTY_USER);
  const [players, setPlayers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [matches, setMatches] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);

  // Active challenge state
  const [selectedOpponent, setSelectedOpponent] = useState(null);
  const [matchType, setMatchType] = useState('Classic full');
  const [roomCode, setRoomCode] = useState('');
  const [stake, setStake] = useState(100);
  const [activeMatchId, setActiveMatchId] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');

  const syncAllFromSupabase = useCallback(async (activeEmail = null) => {
    const emailToUse = activeEmail || user.email;

    const [dbProfiles, dbChallenges, dbTxns, dbWithdrawals, dbBanks] =
      await Promise.all([
        fetchProfilesFromDb(),
        fetchChallengesFromDb(),
        fetchTransactionsFromDb(),
        fetchWithdrawalsFromDb(),
        emailToUse ? fetchBankAccountsFromDb(emailToUse) : Promise.resolve([]),
      ]);

    const mappedPlayers = dbProfiles.map(mapDbProfileToUser);
    setPlayers(mappedPlayers);

    if (emailToUse) {
      const me = mappedPlayers.find(
        (p) => p.email.toLowerCase() === emailToUse.toLowerCase()
      );
      if (me) setUser(me);
    }

    setMatches(
      dbChallenges.map((c) => ({
        id: c.match_id,
        challengeType: c.challenge_type || (c.target_opponent_email ? 'individual' : 'public'),
        creator: c.creator_name,
        creatorEmail: c.creator_email,
        targetOpponentName: c.target_opponent_name || null,
        targetOpponentEmail: c.target_opponent_email || null,
        opponent: c.opponent_name || null,
        opponentEmail: c.opponent_email || null,
        roomCode: c.room_code,
        mode: c.match_type,
        stake: Number(c.stake),
        total: Number(c.total_amount),
        result:
          c.status === 'verified'
            ? 'Won'
            : c.status === 'rejected'
            ? 'Rejected'
            : 'Pending',
        status: c.status,
        winner: c.winner,
        screenshotUrl: c.screenshot_url || '',
        date: new Date(c.created_at).toLocaleString(),
      }))
    );

    setTransactions(
      dbTxns.map((t) => ({
        id: t.txn_code,
        userEmail: t.user_email,
        title: t.title,
        category: t.category,
        amount: Number(t.amount),
        type: t.type,
        date: new Date(t.created_at).toLocaleString(),
        status: t.status,
      }))
    );

    setWithdrawals(
      dbWithdrawals.map((w) => ({
        id: w.request_id,
        user: w.user_name,
        email: w.user_email,
        bankSummary: w.bank_summary,
        amount: Number(w.amount),
        status: w.status,
        txnId: w.txn_id || '',
        paymentProofUrl: w.payment_proof_url || '',
        date: new Date(w.created_at).toLocaleString(),
      }))
    );

    if (emailToUse) {
      setBankAccounts(dbBanks);
    }
  }, [user.email]);

  const hydrateAuthenticatedUser = useCallback(
    async (authUser) => {
      if (!authUser?.email) return;
      const email = authUser.email.toLowerCase();
      let profile = await fetchProfileByEmail(email);

      if (!profile) {
        const fullName =
          authUser.user_metadata?.full_name ||
          email.split('@')[0];
        const firstName = fullName.split(' ')[0];
        const playerId = `LGC-${Math.floor(1000 + Math.random() * 8999)}`;
        profile = await upsertProfileInDb({
          auth_id: authUser.id,
          player_id: playerId,
          name: firstName,
          full_name: fullName,
          email,
          wallet_balance: 0,
          role: 'player',
          online: true,
        });
      }

      const mapped = mapDbProfileToUser(profile);
      setUser(mapped);
      await syncAllFromSupabase(email);
    },
    [syncAllFromSupabase]
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        hydrateAuthenticatedUser(data.session.user);
      } else {
        syncAllFromSupabase();
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setScreen('reset-password');
        return;
      }
      if (session?.user) {
        hydrateAuthenticatedUser(session.user).then(() => {
          setScreen((prev) =>
            prev === 'login' || prev === 'register' || prev === 'splash'
              ? 'home'
              : prev
          );
        });
      }
    });

    return () => sub?.subscription?.unsubscribe();
  }, [hydrateAuthenticatedUser, syncAllFromSupabase]);

  // Real-time Supabase sync for challenges so Available Challenges & My Matches update live
  useEffect(() => {
    const channel = supabase
      .channel('challenges-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'challenges' },
        () => {
          syncAllFromSupabase();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [syncAllFromSupabase]);

  const handleSplashComplete = useCallback(() => {
    setScreen((prev) => {
      if (prev !== 'splash') return prev;
      return user.email ? 'home' : 'login';
    });
  }, [user.email]);

  const handleLoginSuccess = async (authUser) => {
    await hydrateAuthenticatedUser(authUser);
    setScreen('home');
  };

  const handleRegisterSuccess = async ({ fullName, email, authUser }) => {
    const firstName = fullName.split(' ')[0] || 'Player';
    const playerId = `LGC-${Math.floor(1000 + Math.random() * 8999)}`;
    await upsertProfileInDb({
      auth_id: authUser?.id || null,
      player_id: playerId,
      name: firstName,
      full_name: fullName,
      email: email.toLowerCase(),
      wallet_balance: 0,
      role: 'player',
      online: true,
    });
    await hydrateAuthenticatedUser(authUser || { email });
    setScreen('home');
  };

  const handleAddBankAccount = async ({
    accountHolder,
    bankName,
    accountNumber,
    ifscCode,
    accountType,
  }) => {
    const last4 = accountNumber.slice(-4);
    const masked = `XXXX XXXX ${last4}`;
    const saved = await addBankAccountInDb({
      user_email: user.email,
      account_holder: accountHolder,
      bank_name: bankName,
      account_number_last4: last4,
      account_number_masked: masked,
      ifsc_code: ifscCode,
      account_type: accountType,
      is_default: bankAccounts.length === 0,
    });
    await syncAllFromSupabase(user.email);
    return saved;
  };

  const handleSetDefaultBank = async (bankId) => {
    await setDefaultBankAccountInDb(bankId, user.email);
    await syncAllFromSupabase(user.email);
  };

  const handleDeleteBankAccount = async (bankId) => {
    await deleteBankAccountInDb(bankId);
    await syncAllFromSupabase(user.email);
  };

  const handleDeposit = async (amount, method) => {
    const orderRes = await fetch('/api/razorpay-create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount,
        email: user.email,
        paymentMethod: method,
      }),
    });
    const orderData = await orderRes.json();
    if (!orderRes.ok || !orderData?.orderId) {
      throw new Error(orderData?.error || 'Could not create Razorpay order.');
    }

    if (typeof window === 'undefined' || !window.Razorpay) {
      throw new Error('Razorpay Checkout SDK failed to load. Refresh and try again.');
    }

    await new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: orderData.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'Ludo Game Changers',
        description: `Wallet Deposit (${orderData.depositCode})`,
        order_id: orderData.orderId,
        prefill: {
          name: user.fullName || user.name || '',
          email: user.email || '',
        },
        theme: { color: '#7c3aed' },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/razorpay-verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                email: user.email,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData?.ok) {
              reject(new Error(verifyData?.error || 'Payment verification failed.'));
              return;
            }
            await syncAllFromSupabase(user.email);
            resolve(verifyData);
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => {
            reject(new Error('Payment cancelled.'));
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        reject(new Error(resp?.error?.description || 'Razorpay payment failed.'));
      });

      rzp.open();
    });
  };

  const handleWithdraw = async (amount, bankAccount) => {
    const requestId = `#WD${Math.floor(10000 + Math.random() * 89999)}`;
    const txnCode = `TXN-${Math.floor(100000 + Math.random() * 899999)}`;
    const newBalance = Math.max(0, Number(user.walletBalance || 0) - amount);
    const bankSummary = `${bankAccount.bank_name} • ${bankAccount.account_number_masked} (${bankAccount.ifsc_code})`;

    await Promise.all([
      createWithdrawalInDb({
        request_id: requestId,
        user_email: user.email,
        user_name: user.fullName || user.name,
        bank_account_id: bankAccount.id,
        bank_summary: bankSummary,
        amount,
        status: 'pending',
      }),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: `Withdrawal Request ${requestId}`,
        category: 'withdrawal',
        amount,
        type: 'debit',
        status: 'Pending',
      }),
      updateProfileStatsInDb(user.email, {
        wallet_balance: newBalance,
      }),
    ]);

    await syncAllFromSupabase(user.email);
  };

  const handleCreateChallenge = async (enteredRoomCode) => {
    const isIndividual = Boolean(selectedOpponent?.email);
    if (isIndividual) {
      const duplicate = matches.find(
        (m) =>
          m.challengeType === 'individual' &&
          m.creatorEmail?.toLowerCase() === user.email.toLowerCase() &&
          m.targetOpponentEmail?.toLowerCase() === selectedOpponent.email.toLowerCase() &&
          m.status === 'waiting_opponent'
      );
      if (duplicate) {
        throw new Error(`You already have a pending challenge with ${selectedOpponent.name}.`);
      }
    }

    const nextId = `#LC${Math.floor(1000 + Math.random() * 8999)}`;
    const newBalance = Math.max(0, user.walletBalance - stake);
    const txnCode = `TXN-${Math.floor(100000 + Math.random() * 899999)}`;
    const cleanRoom = (enteredRoomCode || roomCode || '').trim();

    setActiveMatchId(nextId);
    setScreenshotUrl('');
    setRoomCode('');

    await Promise.all([
      updateProfileStatsInDb(user.email, { wallet_balance: newBalance }),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: isIndividual
          ? `Individual Challenge ${nextId} (to ${selectedOpponent.name})`
          : `Challenge Entry ${nextId}`,
        category: 'game',
        amount: stake,
        type: 'debit',
        status: 'Completed',
      }),
      createChallengeInDb({
        match_id: nextId,
        challenge_type: isIndividual ? 'individual' : 'public',
        creator_name: user.name,
        creator_email: user.email,
        target_opponent_name: isIndividual ? selectedOpponent.name : null,
        target_opponent_email: isIndividual ? selectedOpponent.email : null,
        opponent_name: null,
        opponent_email: null,
        match_type: matchType,
        room_code: cleanRoom,
        stake,
        total_amount: stake * 2,
        creator_payment_status: 'paid',
        opponent_payment_status: 'pending',
        status: 'waiting_opponent',
      }),
    ]);

    await syncAllFromSupabase(user.email);
    setScreen(isIndividual ? 'find-players' : 'challenge-request');
  };

  const handleAcceptChallenge = async (challenge, isIndividual = false) => {
    if (Number(user.walletBalance || 0) < Number(challenge.stake)) {
      throw new Error(`Insufficient balance. Please deposit ₹${challenge.stake} first.`);
    }

    const reserved = await acceptChallengeAtomically({
      matchId: challenge.id,
      opponentEmail: user.email,
      opponentName: user.name,
      isIndividual,
    });

    const newBalance = Math.max(0, Number(user.walletBalance || 0) - Number(challenge.stake));
    const txnCode = `TXN-${Math.floor(100000 + Math.random() * 899999)}`;

    await Promise.all([
      updateProfileStatsInDb(user.email, { wallet_balance: newBalance }),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: `Accepted Challenge ${challenge.id}`,
        category: 'game',
        amount: challenge.stake,
        type: 'debit',
        status: 'Completed',
      }),
    ]);

    await syncAllFromSupabase(user.email);
    setActiveMatchId(reserved.match_id);
    setStake(Number(reserved.stake));
    setMatchType(reserved.match_type);
    setRoomCode(reserved.room_code);
    setSelectedOpponent({
      name: reserved.creator_name,
      initials: reserved.creator_name.slice(0, 2).toUpperCase(),
    });
    setScreen('game-confirmation');
  };

  const handleRejectIndividual = async (challenge) => {
    await rejectIndividualChallenge({
      matchId: challenge.id,
      opponentEmail: user.email,
    });
    // Refund creator's entry stake on rejection
    if (challenge.creatorEmail) {
      const creatorProf = await fetchProfileByEmail(challenge.creatorEmail);
      if (creatorProf) {
        await updateProfileStatsInDb(challenge.creatorEmail, {
          wallet_balance: Number(creatorProf.wallet_balance || 0) + Number(challenge.stake || 0),
        });
      }
    }
    await syncAllFromSupabase(user.email);
  };

  const handleOpponentPaid = useCallback(async () => {
    if (activeMatchId) {
      await updateChallengeInDb(activeMatchId, { status: 'confirmed' });
    }
    setScreen('game-confirmation');
  }, [activeMatchId]);

  const handleSubmitMatchResult = async ({ outcome, reason, screenshotUrl: uploadedUrl }) => {
    if (!activeMatchId) return;

    if (outcome === 'cancel') {
      const target = matches.find((m) => m.id === activeMatchId);
      await updateChallengeInDb(activeMatchId, {
        status: 'cancelled',
        remarks: reason,
        screenshot_url: uploadedUrl || null,
      });
      // Refund creator & opponent stakes on cancellation
      if (target) {
        if (target.creatorEmail) {
          const cp = await fetchProfileByEmail(target.creatorEmail);
          if (cp) {
            await updateProfileStatsInDb(target.creatorEmail, {
              wallet_balance: Number(cp.wallet_balance || 0) + Number(target.stake || 0),
            });
          }
        }
        if (target.opponentEmail) {
          const op = await fetchProfileByEmail(target.opponentEmail);
          if (op) {
            await updateProfileStatsInDb(target.opponentEmail, {
              wallet_balance: Number(op.wallet_balance || 0) + Number(target.stake || 0),
            });
          }
        }
      }
      await syncAllFromSupabase(user.email);
      setScreen('my-matches');
      return;
    }

    if (outcome === 'lost') {
      const target = matches.find((m) => m.id === activeMatchId);
      const otherName =
        target?.creatorEmail?.toLowerCase() === user.email.toLowerCase()
          ? target?.opponent
          : target?.creator;
      await updateChallengeInDb(activeMatchId, {
        status: 'under_review',
        winner: otherName || 'Opponent',
        remarks: reason || 'Player reported loss',
        screenshot_url: uploadedUrl || null,
      });
      await syncAllFromSupabase(user.email);
      setScreen('my-matches');
      return;
    }

    // outcome === 'won'
    setScreenshotUrl(uploadedUrl);
    await updateChallengeInDb(activeMatchId, {
      status: 'under_review',
      winner: user.name,
      winner_email: user.email,
      remarks: reason || null,
      screenshot_url: uploadedUrl,
    });
    await syncAllFromSupabase(user.email);
    setScreen('upload-screenshot');
  };

  const creditMatchWinner = async (matchId) => {
    const target = matches.find((m) => m.id === matchId);
    if (!target || target.status === 'verified') return;

    const winnerEmail = target.creatorEmail || user.email;
    const winnerName = target.creator || user.name;
    const winnerProfile = await fetchProfileByEmail(winnerEmail);
    const txnCode = `TXN-${Math.floor(100000 + Math.random() * 899999)}`;

    if (winnerProfile) {
      const nextGamesWon = Number(winnerProfile.games_won || 0) + 1;
      const nextTotalGames = Number(winnerProfile.total_games || 0) + 1;
      const nextWinRate = Math.round((nextGamesWon / nextTotalGames) * 100);

      await updateProfileStatsInDb(winnerEmail, {
        wallet_balance: Number(winnerProfile.wallet_balance || 0) + target.total,
        total_earnings: Number(winnerProfile.total_earnings || 0) + target.total,
        games_won: nextGamesWon,
        challenges_won: Number(winnerProfile.challenges_won || 0) + 1,
        total_games: nextTotalGames,
        win_rate: nextWinRate,
        last_win_at: new Date().toISOString(),
      });
    }

    await Promise.all([
      updateChallengeInDb(matchId, {
        status: 'verified',
        winner: winnerName,
        winner_email: winnerEmail,
        completed_at: new Date().toISOString(),
      }),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: winnerEmail,
        title: `Match ${matchId} Won (vs ${target.opponent})`,
        category: 'earning',
        amount: target.total,
        type: 'credit',
        status: 'Completed',
      }),
    ]);

    await syncAllFromSupabase(user.email);
  };

  const handleAdminRejectMatch = async (matchId) => {
    await updateChallengeInDb(matchId, { status: 'rejected' });
    await syncAllFromSupabase(user.email);
  };

  const handleApproveWithdrawal = async (requestId, txnId = '', proofUrl = '') => {
    await updateWithdrawalInDb(requestId, {
      status: 'approved',
      txn_id: txnId || null,
      payment_proof_url: proofUrl || null,
    });
    await syncAllFromSupabase(user.email);
  };

  const handleMarkWithdrawalPaid = async (requestId, txnId = '', proofUrl = '') => {
    const target = withdrawals.find((w) => w.id === requestId);
    await updateWithdrawalInDb(requestId, {
      status: 'completed',
      txn_id: txnId || null,
      payment_proof_url: proofUrl || null,
      processed_at: new Date().toISOString(),
    });
    if (target?.email) {
      const prof = await fetchProfileByEmail(target.email);
      if (prof) {
        await updateProfileStatsInDb(target.email, {
          total_withdrawals: Number(prof.total_withdrawals || 0) + Number(target.amount || 0),
        });
      }
    }
    await syncAllFromSupabase(user.email);
  };

  const handleRejectWithdrawal = async (requestId) => {
    const target = withdrawals.find((w) => w.id === requestId);
    await updateWithdrawalInDb(requestId, { status: 'rejected' });
    if (target?.email) {
      const prof = await fetchProfileByEmail(target.email);
      if (prof) {
        await updateProfileStatsInDb(target.email, {
          wallet_balance: Number(prof.wallet_balance || 0) + Number(target.amount || 0),
        });
      }
    }
    await syncAllFromSupabase(user.email);
  };

  const handleAdjustPlayerWallet = async (playerId, delta) => {
    const target = players.find((p) => p.id === playerId);
    if (!target?.email) return;
    const nextBal = Math.max(0, Number(target.walletBalance || 0) + delta);
    await updateProfileStatsInDb(target.email, { wallet_balance: nextBal });
    await syncAllFromSupabase(user.email);
  };

  if (screen === 'admin-panel') {
    if (user.email && user.role !== 'admin') {
      return (
        <MobileShell>
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-amber-400">
              Admin Access Required
            </h2>
            <p className="text-xs text-indigo-100 max-w-xs">
              Your account ({user.email}) does not have administrator privileges.
            </p>
            <button
              onClick={() => {
                window.history.replaceState(null, '', '/');
                setScreen('home');
              }}
              className="gold-btn rounded-full px-6 py-2.5 font-display text-sm font-bold"
            >
              Return to Home
            </button>
          </div>
        </MobileShell>
      );
    }

    return (
      <AdminPanelScreen
        players={players}
        matches={matches}
        transactions={transactions}
        withdrawals={withdrawals}
        onBackToApp={() => {
          window.history.replaceState(null, '', '/');
          setScreen(user.email ? 'home' : 'login');
        }}
        onApproveMatch={creditMatchWinner}
        onRejectMatch={handleAdminRejectMatch}
        onApproveWithdrawal={handleApproveWithdrawal}
        onMarkWithdrawalPaid={handleMarkWithdrawalPaid}
        onRejectWithdrawal={handleRejectWithdrawal}
        onAdjustPlayerWallet={handleAdjustPlayerWallet}
      />
    );
  }

  const showBottomNav = !AUTH_SCREENS.has(screen);
  const activeNavTab =
    screen === 'add-money' || screen === 'withdraw' || screen === 'transactions' || screen === 'wallet'
      ? 'wallet'
      : screen === 'challenge-room' || screen === 'find-players'
      ? 'find-players'
      : screen;

  const fixedFooter = showBottomNav ? (
    <BottomNav
      activeTab={activeNavTab}
      onNavigate={(target) => setScreen(target)}
      onQuickCreate={() => {
        setSelectedOpponent(null);
        setRoomCode('');
        setScreen('create-challenge');
      }}
    />
  ) : null;

  return (
    <MobileShell footer={fixedFooter}>
      {screen === 'splash' && <SplashScreen onComplete={handleSplashComplete} />}

      {screen === 'login' && (
        <LoginScreen
          onLoginSuccess={handleLoginSuccess}
          onGoRegister={() => setScreen('register')}
        />
      )}

      {screen === 'register' && (
        <RegisterScreen
          onRegisterSuccess={handleRegisterSuccess}
          onGoLogin={() => setScreen('login')}
        />
      )}

      {screen === 'reset-password' && (
        <ResetPasswordScreen onDone={() => setScreen('login')} />
      )}

      {screen === 'home' && (
        <HomeScreen
          user={user}
          notifications={matches
            .filter(
              (m) =>
                m.challengeType === 'individual' &&
                m.status === 'waiting_opponent' &&
                m.targetOpponentEmail?.toLowerCase() === user.email?.toLowerCase()
            )
            .map((m) => ({
              text: `${m.creator} sent you a ₹${m.stake} Ludo challenge (${m.id})!`,
              target: 'find-players',
            }))}
          onNavigate={(target) => setScreen(target)}
          onSelectOpponent={setSelectedOpponent}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardScreen
          players={players}
          currentUser={user}
          transactions={transactions}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'available-challenges' && (
        <AvailableChallengesScreen
          challenges={matches}
          currentUser={user}
          onRefresh={() => syncAllFromSupabase(user.email)}
          onBack={() => setScreen('home')}
          onAcceptChallenge={handleAcceptChallenge}
          onGoCreate={() => setScreen('create-challenge')}
        />
      )}

      {screen === 'challenge-created' && (
        <ChallengeCreatedScreen
          challenges={matches}
          currentUserEmail={user.email}
          onBack={() => setScreen('home')}
          onCreateNew={() => {
            setRoomCode('');
            setScreen('create-challenge');
          }}
          onOpenChallenge={(c) => {
            setActiveMatchId(c.id);
            setStake(c.stake);
            setMatchType(c.mode);
            setRoomCode(c.roomCode || '');
            if (c.opponent) {
              setSelectedOpponent({ name: c.opponent, initials: c.opponent.slice(0, 2).toUpperCase() });
              setScreen('game-confirmation');
            } else {
              setSelectedOpponent(null);
              setScreen('challenge-request');
            }
          }}
        />
      )}

      {screen === 'find-players' && (
        <FindPlayersScreen
          players={players.filter((p) => p.email !== user.email)}
          challenges={matches}
          currentUserEmail={user.email}
          onBack={() => setScreen('home')}
          onChallengePlayer={(player) => {
            setSelectedOpponent(player);
            setRoomCode('');
            setScreen('create-challenge');
          }}
          onAcceptIndividual={(c) => handleAcceptChallenge(c, true)}
          onRejectIndividual={handleRejectIndividual}
          onOpenMatch={(m) => {
            setActiveMatchId(m.id);
            setStake(m.stake);
            setMatchType(m.mode);
            setRoomCode(m.roomCode || '');
            setSelectedOpponent({
              name: m.opponent || m.targetOpponentName || m.creator,
              initials: (m.opponent || m.targetOpponentName || m.creator).slice(0, 2).toUpperCase(),
            });
            setScreen('game-confirmation');
          }}
        />
      )}

      {screen === 'challenge-room' && (
        <ChallengeRoomScreen
          user={user}
          opponent={selectedOpponent}
          matchType={matchType}
          roomCode={roomCode}
          onChangeMatchType={setMatchType}
          onChangeRoomCode={setRoomCode}
          onBack={() => setScreen('find-players')}
          onShareCode={() => setScreen('create-challenge')}
        />
      )}

      {screen === 'create-challenge' && (
        <CreateChallengeScreen
          matchType={matchType}
          stake={stake}
          roomCode={roomCode}
          targetOpponent={selectedOpponent}
          walletBalance={user.walletBalance}
          onChangeMatchType={setMatchType}
          onChangeStake={setStake}
          onChangeRoomCode={setRoomCode}
          onBack={() => setScreen(selectedOpponent ? 'find-players' : 'home')}
          onCreate={handleCreateChallenge}
        />
      )}

      {screen === 'challenge-request' && (
        <ChallengeRequestScreen
          user={user}
          challenge={matches.find((m) => m.id === activeMatchId)}
          stake={stake}
          onBack={() => setScreen('challenge-created')}
          onViewCreatedChallenges={() => setScreen('challenge-created')}
          onProceedToPlay={() => setScreen('game-confirmation')}
        />
      )}

      {screen === 'game-confirmation' && (
        <GameConfirmationScreen
          user={user}
          opponent={selectedOpponent}
          matchType={matchType}
          stake={stake}
          onBack={() => setScreen('challenge-request')}
          onOpenLudo={() => setScreen('match-progress')}
        />
      )}

      {screen === 'match-progress' && (
        <MatchProgressScreen
          matchId={activeMatchId}
          onBack={() => setScreen('game-confirmation')}
          onSubmitResult={handleSubmitMatchResult}
        />
      )}

      {screen === 'upload-screenshot' && (
        <UploadScreenshotScreen
          matchId={activeMatchId}
          stake={stake}
          screenshotUrl={screenshotUrl}
          onBack={() => setScreen('match-progress')}
          onTrackVerification={() => setScreen('admin-verification')}
          onBackHome={() => setScreen('admin-verification')}
        />
      )}

      {screen === 'admin-verification' && (
        <AdminVerificationScreen
          matchId={activeMatchId}
          matchType={matchType}
          stake={stake}
          onBack={() => setScreen('upload-screenshot')}
          onVerified={() => setScreen('result-verification')}
        />
      )}

      {screen === 'result-verification' && (
        <ResultVerificationScreen
          matchId={activeMatchId}
          stake={stake}
          onBack={() => setScreen('admin-verification')}
          onBackHome={async () => {
            await creditMatchWinner(activeMatchId);
            setScreen('home');
          }}
        />
      )}

      {(screen === 'wallet' ||
        screen === 'add-money' ||
        screen === 'withdraw' ||
        screen === 'transactions') && (
        <WalletScreen
          user={user}
          initialMode={
            screen === 'add-money'
              ? 'add'
              : screen === 'transactions'
              ? 'overview'
              : 'withdraw'
          }
          transactions={transactions.filter(
            (t) => !t.userEmail || t.userEmail.toLowerCase() === user.email.toLowerCase()
          )}
          bankAccounts={bankAccounts}
          withdrawals={withdrawals.filter(
            (w) => w.email?.toLowerCase() === user.email.toLowerCase()
          )}
          onBack={() => setScreen('home')}
          onAddBankAccount={handleAddBankAccount}
          onSetDefaultBank={handleSetDefaultBank}
          onDeleteBankAccount={handleDeleteBankAccount}
          onDeposit={handleDeposit}
          onWithdraw={handleWithdraw}
        />
      )}

      {screen === 'my-matches' && (
        <MyMatchesScreen
          matches={matches.filter(
            (m) =>
              m.creatorEmail?.toLowerCase() === user.email.toLowerCase() ||
              m.opponentEmail?.toLowerCase() === user.email.toLowerCase() ||
              m.targetOpponentEmail?.toLowerCase() === user.email.toLowerCase()
          )}
          currentUserEmail={user.email}
          onBack={() => setScreen('home')}
          onStartChallenge={() => {
            setSelectedOpponent(null);
            setRoomCode('');
            setScreen('create-challenge');
          }}
          onAcceptIndividual={(c) => handleAcceptChallenge(c, true)}
          onRejectIndividual={handleRejectIndividual}
          onOpenMatch={(m) => {
            setActiveMatchId(m.id);
            setStake(m.stake);
            setMatchType(m.mode);
            setRoomCode(m.roomCode || '');
            const isCreator = m.creatorEmail?.toLowerCase() === user.email.toLowerCase();
            const otherName = isCreator ? m.opponent : m.creator;
            setSelectedOpponent(
              otherName
                ? { name: otherName, initials: otherName.slice(0, 2).toUpperCase() }
                : null
            );
            if (m.status === 'waiting_opponent' || m.status === 'pending_payment') {
              setScreen('challenge-request');
            } else if (m.status === 'under_review') {
              setScreen('admin-verification');
            } else if (m.status === 'verified') {
              setScreen('result-verification');
            } else {
              setScreen('game-confirmation');
            }
          }}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          user={user}
          onBack={() => setScreen('home')}
          onOpenAdmin={() => setScreen('admin-panel')}
          onLogout={async () => {
            await supabase.auth.signOut().catch(() => {});
            setUser(EMPTY_USER);
            setScreen('login');
          }}
        />
      )}
    </MobileShell>
  );
}
