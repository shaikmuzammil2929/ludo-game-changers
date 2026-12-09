export const INITIAL_USER = {
  name: 'Muzammil',
  fullName: 'Muzammil Shaik',
  email: 'muzammil@ludogamechangers.com',
  playerId: 'LGC-8842',
  walletBalance: 2450.0,
  winRate: 76,
  totalGames: 312,
  avatarSeed: 'Muzammil',
};

export const PLAYERS = [
  {
    id: 'LGC-101',
    name: 'Aakash Verma',
    online: true,
    statusText: 'Online',
    winRate: 78,
    games: 642,
    gender: 'male',
    avatarBg: 'from-blue-500 to-indigo-600',
    initials: 'AV',
  },
  {
    id: 'LGC-102',
    name: 'Priya Sharma',
    online: true,
    statusText: 'Online',
    winRate: 72,
    games: 510,
    gender: 'female',
    avatarBg: 'from-pink-500 to-purple-600',
    initials: 'PS',
  },
  {
    id: 'LGC-103',
    name: 'Rahul Singh',
    online: true,
    statusText: 'Online',
    winRate: 70,
    games: 489,
    gender: 'male',
    avatarBg: 'from-emerald-500 to-teal-600',
    initials: 'RS',
  },
  {
    id: 'LGC-104',
    name: 'Neha Patel',
    online: false,
    statusText: 'Last seen 5 min ago',
    winRate: 68,
    games: 421,
    gender: 'female',
    avatarBg: 'from-amber-500 to-orange-600',
    initials: 'NP',
  },
  {
    id: 'LGC-105',
    name: 'Vikram Reddy',
    online: false,
    statusText: 'Last seen 10 min ago',
    winRate: 65,
    games: 397,
    gender: 'male',
    avatarBg: 'from-cyan-500 to-blue-600',
    initials: 'VR',
  },
];

export const GAME_MODES = [
  'Classic Ludo (1 vs 1)',
  'Quick Ludo (1 vs 1)',
  'Master Ludo (1 vs 1)',
  '2-Token Sprint (1 vs 1)',
];

export const CHALLENGE_AMOUNTS = [10, 50, 100, 250, 500];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'TXN-9041',
    title: 'Match #10244 Won (vs Rahul)',
    amount: 200,
    type: 'credit',
    date: 'Today, 07:45 PM',
    status: 'Completed',
  },
  {
    id: 'TXN-9040',
    title: 'Challenge Entry #10244',
    amount: 100,
    type: 'debit',
    date: 'Today, 07:12 PM',
    status: 'Completed',
  },
  {
    id: 'TXN-9039',
    title: 'Wallet Top-up via UPI',
    amount: 1000,
    type: 'credit',
    date: 'Yesterday, 04:20 PM',
    status: 'Completed',
  },
  {
    id: 'TXN-9038',
    title: 'Bank Withdrawal',
    amount: 500,
    type: 'debit',
    date: '06 Dec, 01:15 PM',
    status: 'Completed',
  },
];

export const INITIAL_MATCHES = [
  {
    id: '#10244',
    opponent: 'Rahul Singh',
    mode: 'Classic Ludo (1 vs 1)',
    stake: 100,
    total: 200,
    result: 'Won',
    date: 'Today, 07:45 PM',
  },
  {
    id: '#10239',
    opponent: 'Aakash Verma',
    mode: 'Quick Ludo (1 vs 1)',
    stake: 50,
    total: 100,
    result: 'Lost',
    date: 'Yesterday, 09:10 PM',
  },
  {
    id: '#10231',
    opponent: 'Neha Patel',
    mode: 'Classic Ludo (1 vs 1)',
    stake: 250,
    total: 500,
    result: 'Won',
    date: '06 Dec, 06:30 PM',
  },
];
