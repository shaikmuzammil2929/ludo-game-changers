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
  Layers,
  Link2,
  UploadCloud,
  ArrowRight,
  Award,
  Headphones,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import {
  CrownSvg,
  GoldCoins3D,
  LudoBoardHeroArt,
  PlayerAvatar,
} from '../components/LudoDecor';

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

export function HomeScreen({ user, notifications = [], onNavigate, onSelectOpponent }) {
  const [bannerIdx, setBannerIdx] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSupport, setShowSupport] = useState(false);

  const supportNumbers = [
    { label: 'Support Desk 1', number: '9347503811' },
    { label: 'Support Desk 2', number: '9100523184' },
  ];

  const activeBanner = BANNERS[bannerIdx];

  const gridActions = [
    { id: 'find-players', label: 'Find Players', icon: Users, iconColor: 'text-white' },
    { id: 'create-challenge', label: 'Create Battle', icon: Gamepad2, iconColor: 'text-white' },
    { id: 'my-matches', label: 'My Matches', icon: Trophy, iconColor: 'text-amber-400' },
    { id: 'leaderboard', label: 'Leaderboard', icon: Award, iconColor: 'text-amber-400' },
    { id: 'withdraw', label: 'Withdraw', icon: Landmark, iconColor: 'text-white' },
    { id: 'available-challenges', label: 'Available Challenges', icon: Layers, iconColor: 'text-amber-400' },
  ];

  return (
    <div className="flex-1 flex flex-col px-4 pt-1 pb-4 gap-3.5 relative animate-screen-enter">
      {/* Top User Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-2.5 text-left group"
        >
          <PlayerAvatar
            name={user.name}
            initials={user.name.slice(0, 2).toUpperCase()}
            size="sm"
          />
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition">
              Hi, {user.name}
            </span>
            <CrownSvg className="w-5 h-4 animate-pulse-glow" />
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSupport(true)}
            aria-label="Customer Service"
            className="px-2.5 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/60 flex items-center gap-1.5 text-emerald-300 hover:bg-emerald-500/30 transition text-xs font-bold"
          >
            <Headphones className="w-4 h-4" />
            <span className="hidden xs:inline">Support</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowNotifs((s) => !s)}
            aria-label="Notifications"
            className="w-10 h-10 rounded-full bg-indigo-900/70 border border-indigo-400/50 flex items-center justify-center text-white hover:border-amber-400 transition relative"
          >
            <Bell className="w-5 h-5 fill-white/90" />
            {notifications.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-red-500 border border-white text-[10px] font-bold flex items-center justify-center">
                {notifications.length}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-64 glass-card-gold rounded-2xl p-3 z-40 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-amber-300">
                <span>Notifications</span>
                <button onClick={() => setShowNotifs(false)} className="text-white/70 hover:text-white">
                  Close
                </button>
              </div>
              {notifications.length === 0 ? (
                <div className="p-2 rounded-xl bg-indigo-950/75 border border-indigo-400/25 text-indigo-200">
                  No new challenge notifications right now.
                </div>
              ) : (
                notifications.map((n, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setShowNotifs(false);
                      onNavigate(n.target || 'find-players');
                    }}
                    className="w-full text-left p-2 rounded-xl bg-indigo-950/75 border border-indigo-400/25 hover:border-amber-400/60 transition"
                  >
                    {n.text}
                  </button>
                ))
              )}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Wallet Balance Card */}
      <div className="glass-card-gold rounded-2xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <GoldCoins3D className="w-12 h-12 shrink-0 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]" />
          <div>
            <p className="text-xs text-indigo-200/90 font-medium">Wallet Balance</p>
            <p className="font-display text-2xl font-extrabold text-amber-400 leading-tight">
              ₹{user.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('add-money')}
          aria-label="Add Money"
          className="gold-btn btn-shimmer w-11 h-11 rounded-xl flex items-center justify-center"
        >
          <Plus className="w-6 h-6 stroke-[2.8]" />
        </button>
      </div>

      {/* Hero Promo Banner */}
      <div>
        <div className="glass-card-gold rounded-2xl p-4 relative overflow-hidden flex items-center justify-between min-h-[148px]">
          <div className="relative z-10 max-w-[56%]">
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
              className="gold-btn btn-shimmer rounded-full px-4 py-1.5 text-xs font-extrabold inline-flex items-center gap-1"
            >
              <span>{activeBanner.cta}</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[3]" />
            </button>
          </div>

          <LudoBoardHeroArt />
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
              className="glass-card rounded-2xl py-3.5 px-2 flex flex-col items-center justify-center gap-2 hover:border-amber-400/80 active:scale-[0.97] transition"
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
            <div className="w-13 h-13 rounded-full bg-gradient-to-b from-violet-500 to-indigo-700 border-2 border-violet-300/85 shadow-[0_0_20px_rgba(139,92,246,0.8)] flex items-center justify-center mb-1.5">
              <Link2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              Share<br />Ludo Code
            </span>
          </div>

          <ArrowRight className="w-4 h-4 text-violet-300 mt-4 shrink-0" />

          <div className="flex flex-col items-center text-center w-24">
            <div className="w-13 h-13 rounded-full bg-gradient-to-b from-violet-500 to-indigo-700 border-2 border-violet-300/85 shadow-[0_0_20px_rgba(139,92,246,0.8)] flex items-center justify-center mb-1.5">
              <Gamepad2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              Play Game<br />on Ludo
            </span>
          </div>

          <ArrowRight className="w-4 h-4 text-violet-300 mt-4 shrink-0" />

          <div className="flex flex-col items-center text-center w-24">
            <div className="w-13 h-13 rounded-full bg-gradient-to-b from-violet-500 to-indigo-700 border-2 border-violet-300/85 shadow-[0_0_20px_rgba(139,92,246,0.8)] flex items-center justify-center mb-1.5">
              <UploadCloud className="w-6 h-6 text-white" />
            </div>
            <span className="text-[11px] font-medium text-white/95 leading-tight">
              Upload<br />Screenshot
            </span>
          </div>
        </div>
      </div>

      {/* Customer Service WhatsApp Modal */}
      {showSupport && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card-gold rounded-2xl p-5 max-w-sm w-full space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Headphones className="w-5 h-5 text-emerald-400" />
                <h3 className="font-display text-lg font-bold text-white">
                  Customer Service
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSupport(false)}
                className="p-1 rounded-full bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-indigo-100/90">
              Need help with challenges, deposits, or withdrawals? Chat with our support team on WhatsApp:
            </p>

            <div className="space-y-2.5">
              {supportNumbers.map((s) => {
                const waUrl = `https://wa.me/91${s.number}?text=${encodeURIComponent(
                  `Hi Ludo Game Changers Support, I need help. (User: ${user.name || 'Player'})`
                )}`;
                return (
                  <div
                    key={s.number}
                    className="p-3 rounded-xl bg-indigo-950/75 border border-indigo-400/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-[11px] text-indigo-200">{s.label}</p>
                      <p className="font-display text-sm font-bold text-white">
                        +91 {s.number}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-extrabold inline-flex items-center gap-1.5 transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={`tel:+91${s.number}`}
                        aria-label={`Call ${s.number}`}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
