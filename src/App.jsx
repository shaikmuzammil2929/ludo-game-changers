import React, { useCallback, useState } from 'react';
import { MobileShell } from './components/MobileShell';
import { BottomNav } from './components/LudoDecor';
import {
  INITIAL_MATCHES,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
  PLAYERS,
} from './data/mockData';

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
import {
  MyMatchesScreen,
  ProfileScreen,
  WalletScreen,
} from './screens/WalletAndExtraScreens';

const MAIN_NAV_SCREENS = new Set([
  'home',
  'find-players',
  'wallet',
  'add-money',
  'withdraw',
  'transactions',
  'my-matches',
  'profile',
]);

export default function App() {
  const [screen, setScreen] = useState('splash');
  const [user, setUser] = useState(INITIAL_USER);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [matches, setMatches] = useState(INITIAL_MATCHES);

  // Active challenge state
  const [selectedOpponent, setSelectedOpponent] = useState(PLAYERS[1]); // Priya Sharma default
  const [matchType, setMatchType] = useState('Classic Ludo (1 vs 1)');
  const [roomCode, setRoomCode] = useState('');
  const [stake, setStake] = useState(100);
  const [activeMatchId, setActiveMatchId] = useState('#10245');

  const handleSplashComplete = useCallback(() => {
    setScreen((prev) => (prev === 'splash' ? 'login' : prev));
  }, []);

  const handleLogin = (email) => {
    if (email) {
      const prefix = email.split('@')[0];
      const formatted = prefix.charAt(0).toUpperCase() + prefix.slice(1);
      setUser((u) => ({
        ...u,
        email,
        name: formatted.toLowerCase().includes('muzammil') ? 'Muzammil' : formatted,
      }));
    }
    setScreen('home');
  };

  const handleRegister = ({ fullName, email }) => {
    const firstName = fullName.split(' ')[0] || 'Champion';
    setUser((u) => ({
      ...u,
      fullName,
      name: firstName,
      email,
    }));
    setScreen('home');
  };

  const handleCreateChallenge = () => {
    const nextId = `#${10245 + matches.length - INITIAL_MATCHES.length}`;
    setActiveMatchId(nextId);

    // Deduct entry stake
    setUser((u) => ({ ...u, walletBalance: Math.max(0, u.walletBalance - stake) }));
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
        title: `Challenge Entry ${nextId}`,
        amount: stake,
        type: 'debit',
        date: 'Just now',
        status: 'Completed',
      },
      ...prev,
    ]);
    setScreen('challenge-request');
  };

  const handleResultVerified = useCallback(() => {
    setScreen('result-verification');
  }, []);

  const handleClaimAndReturnHome = () => {
    const payout = stake * 2;
    const oppName = selectedOpponent ? selectedOpponent.name : 'Priya Sharma';

    setUser((u) => ({
      ...u,
      walletBalance: u.walletBalance + payout,
      totalGames: u.totalGames + 1,
    }));
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
        title: `Match ${activeMatchId} Won (vs ${oppName})`,
        amount: payout,
        type: 'credit',
        date: 'Just now',
        status: 'Completed',
      },
      ...prev,
    ]);
    setMatches((prev) => [
      {
        id: activeMatchId,
        opponent: oppName,
        mode: matchType,
        stake,
        total: payout,
        result: 'Won',
        date: 'Just now',
      },
      ...prev,
    ]);
    setScreen('home');
  };

  const handleAddMoney = (val) => {
    setUser((u) => ({ ...u, walletBalance: u.walletBalance + val }));
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
        title: 'Wallet Top-up via UPI',
        amount: val,
        type: 'credit',
        date: 'Just now',
        status: 'Completed',
      },
      ...prev,
    ]);
  };

  const handleWithdraw = (val) => {
    setUser((u) => ({ ...u, walletBalance: Math.max(0, u.walletBalance - val) }));
    setTransactions((prev) => [
      {
        id: `TXN-${Math.floor(9100 + Math.random() * 899)}`,
        title: 'UPI Withdrawal',
        amount: val,
        type: 'debit',
        date: 'Just now',
        status: 'Completed',
      },
      ...prev,
    ]);
  };

  const showBottomNav = MAIN_NAV_SCREENS.has(screen);
  const activeNavTab =
    screen === 'add-money' || screen === 'withdraw' || screen === 'transactions'
      ? 'wallet'
      : screen;

  return (
    <MobileShell showStatusBar={screen !== 'splash'}>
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
          players={PLAYERS}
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
          onOpponentPaid={() => setScreen('game-confirmation')}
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
          onBack={() => setScreen('game-confirmation')}
          onUploadScreenshot={() => setScreen('upload-screenshot')}
        />
      )}

      {screen === 'upload-screenshot' && (
        <UploadScreenshotScreen
          matchId={activeMatchId}
          stake={stake}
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
          onLogout={() => setScreen('login')}
        />
      )}

      {showBottomNav && (
        <BottomNav
          activeTab={activeNavTab}
          onNavigate={(target) => setScreen(target)}
          onQuickCreate={() => {
            setSelectedOpponent(PLAYERS[1]);
            setScreen('create-challenge');
          }}
        />
      )}
    </MobileShell>
  );
}
