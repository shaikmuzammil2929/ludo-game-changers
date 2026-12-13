import React, { useCallback, useEffect, useState } from 'react';
import { MobileShell } from './components/MobileShell';
import { BottomNav } from './components/LudoDecor';
import {
  INITIAL_MATCHES,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
  PLAYERS,
} from './data/mockData';
import {
  INITIAL_SHARE_CODES,
  INITIAL_WITHDRAWALS,
  SEEDED_ADMIN_GAMES,
} from './lib/adminData';
import { supabase } from './lib/supabase';
import {
  createChallengeInDb,
  fetchChallengesFromDb,
  fetchProfilesFromDb,
  fetchTransactionsFromDb,
  insertTransactionInDb,
  updateChallengeInDb,
  updateWalletInDb,
  upsertProfileInDb,
} from './lib/api';

import { SplashScreen } from './screens/SplashScreen';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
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
import { AdminPanelScreen } from './screens/AdminPanelScreen';
import {
  MyMatchesScreen,
  ProfileScreen,
  WalletScreen,
} from './screens/WalletAndExtraScreens';

const AUTH_SCREENS = new Set(['splash', 'login', 'register']);

function getInitialScreen() {
  if (typeof window === 'undefined') return 'splash';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  if (
    path.includes('/admin') ||
    hash.includes('admin') ||
    params.get('page') === 'admin'
  ) {
    return 'admin-panel';
  }
  return 'splash';
}

export default function App() {
  const [screen, setScreen] = useState(getInitialScreen);
  const [user, setUser] = useState(INITIAL_USER);
  const [players, setPlayers] = useState(
    PLAYERS.map((p) => ({ ...p, walletBalance: 1850 }))
  );
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [matches, setMatches] = useState([
    ...SEEDED_ADMIN_GAMES,
    ...INITIAL_MATCHES.map((m) => ({ ...m, status: 'verified', creator: 'Muzammil' })),
  ]);
  const [withdrawals, setWithdrawals] = useState(INITIAL_WITHDRAWALS);
  const [shareCodes, setShareCodes] = useState(INITIAL_SHARE_CODES);

  // Active challenge state
  const [selectedOpponent, setSelectedOpponent] = useState(PLAYERS[1]);
  const [matchType, setMatchType] = useState('Classic Ludo (1 vs 1)');
  const [roomCode, setRoomCode] = useState('');
  const [stake, setStake] = useState(100);
  const [activeMatchId, setActiveMatchId] = useState('#10245');
  const [screenshotUrl, setScreenshotUrl] = useState('');

  const syncFromSupabase = useCallback(async () => {
    const [dbProfiles, dbChallenges, dbTxns] = await Promise.all([
      fetchProfilesFromDb(),
      fetchChallengesFromDb(),
      fetchTransactionsFromDb(),
    ]);

    if (dbProfiles && dbProfiles.length > 0) {
      const mapped = dbProfiles.map((p) => ({
        id: p.player_id,
        name: p.name,
        online: p.online,
        statusText: p.status_text || (p.online ? 'Online' : 'Offline'),
        winRate: p.win_rate,
        games: p.total_games,
        gender: p.gender || 'male',
        avatarBg: p.gender === 'female' ? 'from-pink-500 to-purple-600' : 'from-blue-500 to-indigo-600',
        initials: p.name.slice(0, 2).toUpperCase(),
        walletBalance: Number(p.wallet_balance || 0),
      }));
      setPlayers(mapped);
    }

    if (dbChallenges && dbChallenges.length > 0) {
      setMatches(
        dbChallenges.map((c) => ({
          id: c.match_id,
          opponent: c.opponent_name,
          mode: c.match_type,
          stake: Number(c.stake),
          total: Number(c.total_amount),
          result: c.status === 'verified' ? 'Won' : c.status === 'rejected' ? 'Rejected' : 'Pending',
          status: c.status,
          screenshotUrl: c.screenshot_url || '',
          date: new Date(c.created_at).toLocaleDateString(),
        }))
      );
    }

    if (dbTxns && dbTxns.length > 0) {
      setTransactions(
        dbTxns.map((t) => ({
          id: t.txn_code,
          title: t.title,
          amount: Number(t.amount),
          type: t.type,
          date: new Date(t.created_at).toLocaleDateString(),
          status: t.status,
        }))
      );
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      if (
        window.location.hash.toLowerCase().includes('admin') ||
        window.location.pathname.toLowerCase().includes('/admin')
      ) {
        setScreen('admin-panel');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    syncFromSupabase();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email) {
        const email = session.user.email;
        const fullName = session.user.user_metadata?.full_name || email.split('@')[0];
        setUser((u) => ({
          ...u,
          email,
          fullName,
          name: fullName.split(' ')[0],
        }));
      }
    });
    return () => sub?.subscription?.unsubscribe();
  }, [syncFromSupabase]);

  const handleSplashComplete = useCallback(() => {
    setScreen((prev) => (prev === 'splash' ? 'login' : prev));
  }, []);

  const handleLogin = async (email) => {
    const prefix = email.split('@')[0];
    const formatted = prefix.charAt(0).toUpperCase() + prefix.slice(1);
    const displayName = formatted.toLowerCase().includes('muzammil') ? 'Muzammil' : formatted;

    setUser((u) => ({
      ...u,
      email,
      name: displayName,
    }));

    await upsertProfileInDb({
      player_id: user.playerId,
      name: displayName,
      full_name: user.fullName,
      email,
      wallet_balance: user.walletBalance,
      win_rate: user.winRate,
      total_games: user.totalGames,
      online: true,
      status_text: 'Online',
      gender: 'male',
    });

    setScreen('home');
  };

  const handleRegister = async ({ fullName, email }) => {
    const firstName = fullName.split(' ')[0] || 'Champion';
    const newId = `LGC-${Math.floor(2000 + Math.random() * 7999)}`;

    setUser((u) => ({
      ...u,
      playerId: newId,
      fullName,
      name: firstName,
      email,
    }));

    await upsertProfileInDb({
      player_id: newId,
      name: firstName,
      full_name: fullName,
      email,
      wallet_balance: user.walletBalance,
      win_rate: 75,
      total_games: 0,
      online: true,
      status_text: 'Online',
      gender: 'male',
    });

    setScreen('home');
  };

  const handleCreateChallenge = async () => {
    const nextId = `#${10245 + matches.length}`;
    const oppName = selectedOpponent ? selectedOpponent.name : 'Priya Sharma';
    const newBalance = Math.max(0, user.walletBalance - stake);
    const txnCode = `TXN-${Math.floor(9100 + Math.random() * 899)}`;

    setActiveMatchId(nextId);
    setScreenshotUrl('');
    setUser((u) => ({ ...u, walletBalance: newBalance }));

    const newTxn = {
      id: txnCode,
      title: `Challenge Entry ${nextId}`,
      amount: stake,
      type: 'debit',
      date: 'Just now',
      status: 'Completed',
    };
    setTransactions((prev) => [newTxn, ...prev]);

    const newMatch = {
      id: nextId,
      opponent: oppName,
      mode: matchType,
      stake,
      total: stake * 2,
      result: 'Pending',
      status: 'pending_payment',
      screenshotUrl: '',
      date: 'Just now',
    };
    setMatches((prev) => [newMatch, ...prev]);

    await Promise.all([
      updateWalletInDb(user.email, newBalance),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: newTxn.title,
        amount: stake,
        type: 'debit',
        status: 'Completed',
      }),
      createChallengeInDb({
        match_id: nextId,
        creator_name: user.name,
        creator_email: user.email,
        opponent_name: oppName,
        match_type: matchType,
        room_code: roomCode || `LGC-${Math.floor(100000 + Math.random() * 900000)}`,
        stake,
        total_amount: stake * 2,
        status: 'pending_payment',
      }),
    ]);

    setScreen('challenge-request');
  };

  const handleOpponentPaid = useCallback(async () => {
    setMatches((prev) =>
      prev.map((m) => (m.id === activeMatchId ? { ...m, status: 'confirmed' } : m))
    );
    await updateChallengeInDb(activeMatchId, { status: 'confirmed' });
    setScreen('game-confirmation');
  }, [activeMatchId]);

  const handleScreenshotUploaded = async (url) => {
    setScreenshotUrl(url);
    setMatches((prev) =>
      prev.map((m) =>
        m.id === activeMatchId ? { ...m, status: 'under_review', screenshotUrl: url } : m
      )
    );
    await updateChallengeInDb(activeMatchId, {
      status: 'under_review',
      screenshot_url: url,
    });
    setScreen('upload-screenshot');
  };

  const handleResultVerified = useCallback(() => {
    setScreen('result-verification');
  }, []);

  const creditMatchPayout = async (matchId, payoutAmount, oppName) => {
    const newBalance = user.walletBalance + payoutAmount;
    const txnCode = `TXN-${Math.floor(9100 + Math.random() * 899)}`;

    setUser((u) => ({
      ...u,
      walletBalance: newBalance,
      totalGames: u.totalGames + 1,
    }));

    const creditTxn = {
      id: txnCode,
      title: `Match ${matchId} Won (vs ${oppName})`,
      amount: payoutAmount,
      type: 'credit',
      date: 'Just now',
      status: 'Completed',
    };
    setTransactions((prev) => [creditTxn, ...prev]);

    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, result: 'Won', status: 'verified' } : m
      )
    );

    await Promise.all([
      updateWalletInDb(user.email, newBalance),
      updateChallengeInDb(matchId, { status: 'verified', winner: user.name }),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: creditTxn.title,
        amount: payoutAmount,
        type: 'credit',
        status: 'Completed',
      }),
    ]);
  };

  const handleClaimAndReturnHome = async () => {
    const payout = stake * 2;
    const oppName = selectedOpponent ? selectedOpponent.name : 'Priya Sharma';
    await creditMatchPayout(activeMatchId, payout, oppName);
    setScreen('home');
  };

  const handleAdminApproveMatch = async (matchId) => {
    const target = matches.find((m) => m.id === matchId);
    if (!target) return;
    await creditMatchPayout(matchId, target.total, target.opponent);
  };

  const handleAdminRejectMatch = async (matchId) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId ? { ...m, result: 'Rejected', status: 'rejected' } : m
      )
    );
    await updateChallengeInDb(matchId, { status: 'rejected' });
  };

  const handleAddMoney = async (val) => {
    const newBalance = user.walletBalance + val;
    const txnCode = `TXN-${Math.floor(9100 + Math.random() * 899)}`;
    setUser((u) => ({ ...u, walletBalance: newBalance }));
    const txn = {
      id: txnCode,
      title: 'Wallet Top-up via UPI',
      amount: val,
      type: 'credit',
      date: 'Just now',
      status: 'Completed',
    };
    setTransactions((prev) => [txn, ...prev]);
    setWithdrawals((prev) => [
      {
        id: `WDR${Math.floor(87422 + Math.random() * 900)}`,
        user: user.name,
        email: user.email,
        amount: val,
        date: 'Just now',
        status: 'pending',
        upi: `${user.name.toLowerCase()}@upi`,
        color: 'bg-indigo-600',
      },
      ...prev,
    ]);
    await Promise.all([
      updateWalletInDb(user.email, newBalance),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: txn.title,
        amount: val,
        type: 'credit',
        status: 'Completed',
      }),
    ]);
  };

  const handleWithdraw = async (val) => {
    const newBalance = Math.max(0, user.walletBalance - val);
    const txnCode = `TXN-${Math.floor(9100 + Math.random() * 899)}`;
    setUser((u) => ({ ...u, walletBalance: newBalance }));
    const txn = {
      id: txnCode,
      title: 'UPI Withdrawal',
      amount: val,
      type: 'debit',
      date: 'Just now',
      status: 'Completed',
    };
    setTransactions((prev) => [txn, ...prev]);
    setWithdrawals((prev) => [
      {
        id: `WDR${Math.floor(87422 + Math.random() * 900)}`,
        user: user.name,
        email: user.email,
        amount: val,
        date: 'Just now',
        status: 'pending',
        upi: `${user.name.toLowerCase()}@upi`,
        color: 'bg-indigo-600',
      },
      ...prev,
    ]);
    await Promise.all([
      updateWalletInDb(user.email, newBalance),
      insertTransactionInDb({
        txn_code: txnCode,
        user_email: user.email,
        title: txn.title,
        amount: val,
        type: 'debit',
        status: 'Completed',
      }),
    ]);
  };

  const handleApproveWithdrawal = (wdrId) => {
    setWithdrawals((prev) =>
      prev.map((w) => (w.id === wdrId ? { ...w, status: 'approved' } : w))
    );
  };

  const handleRejectWithdrawal = (wdrId) => {
    const target = withdrawals.find((w) => w.id === wdrId);
    setWithdrawals((prev) =>
      prev.map((w) => (w.id === wdrId ? { ...w, status: 'rejected' } : w))
    );
    if (target && target.email === user.email) {
      setUser((u) => ({ ...u, walletBalance: u.walletBalance + target.amount }));
    }
  };

  const handleGenerateShareCode = (code) => {
    setShareCodes((prev) => [{ code, reward: 50, uses: 0, status: 'Active' }, ...prev]);
  };

  const handleAdjustPlayerWallet = (playerId, delta) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId
          ? { ...p, walletBalance: Math.max(0, Number(p.walletBalance || 0) + delta) }
          : p
      )
    );
  };

  if (screen === 'admin-panel') {
    return (
      <AdminPanelScreen
        players={players}
        matches={matches}
        transactions={transactions}
        withdrawals={withdrawals}
        shareCodes={shareCodes}
        onBackToApp={() => {
          window.history.replaceState(null, '', '/');
          setScreen('home');
        }}
        onApproveMatch={handleAdminApproveMatch}
        onRejectMatch={handleAdminRejectMatch}
        onApproveWithdrawal={handleApproveWithdrawal}
        onRejectWithdrawal={handleRejectWithdrawal}
        onGenerateShareCode={handleGenerateShareCode}
        onAdjustPlayerWallet={handleAdjustPlayerWallet}
      />
    );
  }

  const showBottomNav = !AUTH_SCREENS.has(screen);
  const activeNavTab =
    screen === 'add-money' || screen === 'withdraw' || screen === 'transactions'
      ? 'wallet'
      : screen === 'challenge-room' || screen === 'find-players'
      ? 'find-players'
      : screen === 'admin-panel'
      ? 'profile'
      : screen;

  const fixedFooter = showBottomNav ? (
    <BottomNav
      activeTab={activeNavTab}
      onNavigate={(target) => setScreen(target)}
      onQuickCreate={() => {
        setSelectedOpponent(players[1] || PLAYERS[1]);
        setScreen('create-challenge');
      }}
    />
  ) : null;

  return (
    <MobileShell footer={fixedFooter}>
      {screen === 'splash' && <SplashScreen onComplete={handleSplashComplete} />}

      {screen === 'login' && (
        <LoginScreen
          onLogin={handleLogin}
          onGoRegister={() => setScreen('register')}
        />
      )}

      {screen === 'register' && (
        <RegisterScreen
          onRegister={handleRegister}
          onGoLogin={() => setScreen('login')}
        />
      )}

      {screen === 'home' && (
        <HomeScreen
          user={user}
          onNavigate={(target) => setScreen(target)}
          onSelectOpponent={setSelectedOpponent}
        />
      )}

      {screen === 'find-players' && (
        <FindPlayersScreen
          players={players}
          onBack={() => setScreen('home')}
          onChallengePlayer={(player) => {
            setSelectedOpponent(player);
            setScreen('challenge-room');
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
          walletBalance={user.walletBalance}
          onChangeMatchType={setMatchType}
          onChangeStake={setStake}
          onBack={() => setScreen('home')}
          onCreate={handleCreateChallenge}
        />
      )}

      {screen === 'challenge-request' && (
        <ChallengeRequestScreen
          user={user}
          opponent={selectedOpponent}
          stake={stake}
          onBack={() => setScreen('create-challenge')}
          onOpponentPaid={handleOpponentPaid}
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
          onUploadScreenshot={handleScreenshotUploaded}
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
          onVerified={handleResultVerified}
        />
      )}

      {screen === 'result-verification' && (
        <ResultVerificationScreen
          matchId={activeMatchId}
          stake={stake}
          onBack={() => setScreen('admin-verification')}
          onBackHome={handleClaimAndReturnHome}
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
              : screen === 'withdraw'
              ? 'withdraw'
              : 'overview'
          }
          transactions={transactions}
          onBack={() => setScreen('home')}
          onAddMoney={handleAddMoney}
          onWithdraw={handleWithdraw}
        />
      )}

      {screen === 'my-matches' && (
        <MyMatchesScreen
          matches={matches}
          onBack={() => setScreen('home')}
          onStartChallenge={() => setScreen('create-challenge')}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          user={user}
          onBack={() => setScreen('home')}
          onOpenAdmin={() => setScreen('admin-panel')}
          onLogout={async () => {
            await supabase.auth.signOut().catch(() => {});
            setScreen('login');
          }}
        />
      )}

    </MobileShell>
  );
}
