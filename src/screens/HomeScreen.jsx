import React, { useState } from 'react';
import {
  Bell,
  Plus,
  ChevronRight,
  Users,
  Gamepad2,
  Trophy,
  Wallet,
  Landmark,
  History,
  Link2,
  UploadCloud,
  ArrowRight,
  Coins,
} from 'lucide-react';
import { CrownSvg, Dice3D, LudoPawn } from '../components/LudoDecor';

const BANNERS = [
  {
    title: 'Play Ludo',
    subtitle: 'Challenge & Earn',
    highlight: 'Real Money',
    cta: 'Play Now',
    action: 'create-challenge',
  },
  {
    title: 'Win ₹500+',
    subtitle: 'Daily 1 vs 1',
    highlight: 'Mega Battles',
    cta: 'Find Players',
    action: 'find-players',
  },
  {
    title: 'Instant Payout',
    subtitle: 'Verified & Safe',
    highlight: 'Wallet Credit',
    cta: 'View Wallet',
    action: 'wallet',
  },
];

export function HomeScreen({ user, onNavigate, onSelectOpponent }) {
  const [bannerIdx, setBannerIdx] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);

  const activeBanner = BANNERS[bannerIdx];

  const gridActions = [
    { id: 'find-players', label: 'Find Players', icon: Users, iconColor: 'text-white' },
    { id: 'create-challenge', label: 'Create Battle', icon: Gamepad2, iconColor: 'text-white' },
    { id: 'my-matches', label: 'My Matches', icon: Trophy, iconColor: 'text-amber-400' },
    { id: 'add-money', label: 'Add Money', icon: Wallet, iconColor: 'text-amber-400' },
    { id: 'withdraw', label: 'Withdraw', icon: Landmark, iconColor: 'text-white' },
    { id: 'transactions', label: 'Transactions', icon: History, iconColor: 'text-white' },
  ];

  return (
    <div className="flex-1 flex flex-col px-4 pt-2 pb-4 gap-3.5 relative">
      {/* Top User Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 border-2 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.45)] flex items-center justify-center font-display font-bold text-base text-white">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition">
              Hi, {user.name}
            </span>
            <CrownSvg className="w-5 h-4" />
          </div>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifs((s) => !s)}
            aria-label="Notifications"
            className="w-10 h-10 rounded-full bg-indigo-900/60 border border-indigo-400/40 flex items-center justify-center text-white hover:border-amber-400 transition relative"
          >
            <Bell className="w-5 h-5 fill-white/90" />
            <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-red-500 border border-white text-[10px] font-bold flex items-center justify-center">
              3
            </span>
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-64 glass-card-gold rounded-2xl p-3 z-40 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-amber-300">
                <span>Notifications</span>
                <button onClick={() => setShowNotifs(false)} className="text-white/70 hover:text-white">
                  Close
                </button>
              </div>
              <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-400/25">
                Priya Sharma is online and ready for a ₹100 challenge!
              </div>
              <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-400/25">
                Match #10244 verified! ₹200 credited to wallet.
              </div>
              <div className="p-2 rounded-xl bg-indigo-950/70 border border-indigo-400/25">
                Daily leaderboard rewards reset in 4 hours.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Wallet Balance Card */}
      <div className="glass-card rounded-2xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
            <Coins className="w-7 h-7 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
          </div>
          <div>
            <p className="text-xs text-indigo-200/85 font-medium">Wallet Balance</p>
            <p className="font-display text-2xl font-bold text-amber-400 leading-tight">
              ₹{user.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('add-money')}
          aria-label="Add Money"
          className="gold-btn w-11 h-11 rounded-xl flex items-center justify-center"
        >
          <Plus className="w-6 h-6 stroke-[2.8]" />
        </button>
      </div>

      {/* Hero Promo Banner */}
      <div>
        <div className="glass-card-gold rounded-2xl p-4 relative overflow-hidden flex items-center justify-between min-h-[146px]">
          <div className="relative z-10 max-w-[58%]">
            <h3 className="font-display text-2xl font-extrabold text-white leading-tight">
              {activeBanner.title}
            </h3>
            <p className="font-display text-base font-bold text-white/95 leading-snug">
              {activeBanner.subtitle}
            </p>
            <p className="font-display text-xl font-extrabold text-amber-400 leading-tight mb-2.5">
              {activeBanner.highlight}
            </p>
            <button
              onClick={() => {
                if (activeBanner.action === 'create-challenge') {
                  onSelectOpponent(null);
                }
                onNavigate(activeBanner.action);
              }}
              className="gold-btn rounded-full px-4 py-1.5 text-xs font-extrabold inline-flex items-center gap-1"
            >
              <span>{activeBanner.cta}</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>

          {/* Right Side Ludo Art */}
          <div className="relative flex flex-col items-center justify-center pr-1">
            <CrownSvg className="w-11 h-8 -mb-1 animate-pulse-glow" />
            <div className="flex items-end gap-1.5">
              <LudoPawn color="blue" />
              <Dice3D className="w-10 h-10 -rotate-12" />
              <LudoPawn color="red" />
            </div>
            <div className="w-28 h-3 mt-1 rounded-full bg-gradient-to-r from-blue-500 via-amber-400 to-green-500 opacity-85 blur-[1px]" />
          </div>
        </div>

        {/* Carousel Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {BANNERS.map((_, i) => (
            <button
              key={i}
              onClick={() => setBannerIdx(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                bannerIdx === i ? 'w-4 bg-amber-400' : 'w-2 bg-indigo-300/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 2x3 Action Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        {gridActions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'create-challenge') onSelectOpponent(null);
                onNavigate(item.id);
              }}
              className="glass-card rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center gap-2 hover:border-amber-400/75 active:scale-[0.97] transition"
            >
              <Icon className={`w-7 h-7 ${item.iconColor} drop-shadow`} />
              <span className="text-xs font-semibold text-white text-center leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* How It Works */}
      <div className="pt-0.5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-amber-400" />
            <h4 className="font-display text-base font-bold text-white">How It Works</h4>
          </div>
          <button
            onClick={() => onNavigate('create-challenge')}
            className="text-amber-400 hover:text-amber-300"
            aria-label="Start Challenge"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-start justify-between px-1">
          <div className="flex flex-col items-center text-center w-24">
            <div className="w-13 h-13 rounded-full bg-gradient-to-b from-violet-500 to-indigo-700 border-2 border-violet-300/80 shadow-[0_0_18px_rgba(139,92,246,0.75)] flex items-center justify-center mb-1.5">
              <Link2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              Share<br />Ludo Code
            </span>
          </div>

          <ArrowRight className="w-4 h-4 text-violet-300 mt-4 shrink-0" />

          <div className="flex flex-col items-center text-center w-24">
            <div className="w-13 h-13 rounded-full bg-gradient-to-b from-violet-500 to-indigo-700 border-2 border-violet-300/80 shadow-[0_0_18px_rgba(139,92,246,0.75)] flex items-center justify-center mb-1.5">
              <Gamepad2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              Play Game<br />on Ludo
            </span>
          </div>

          <ArrowRight className="w-4 h-4 text-violet-300 mt-4 shrink-0" />

          <div className="flex flex-col items-center text-center w-24">
            <div className="w-13 h-13 rounded-full bg-gradient-to-b from-violet-500 to-indigo-700 border-2 border-violet-300/80 shadow-[0_0_18px_rgba(139,92,246,0.75)] flex items-center justify-center mb-1.5">
              <UploadCloud className="w-6 h-6 text-white" />
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              Upload<br />Screenshot
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
