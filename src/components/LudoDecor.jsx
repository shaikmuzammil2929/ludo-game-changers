import React from 'react';
import { ArrowLeft, Home, Users, Plus, Wallet, User, Wifi, Battery, Signal } from 'lucide-react';

export function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[13px] font-semibold text-white/95 select-none z-20 relative">
      <span>9:41</span>
      <div className="flex items-center gap-1.5">
        <Signal className="w-3.5 h-3.5 stroke-[2.4]" />
        <Wifi className="w-3.5 h-3.5 stroke-[2.4]" />
        <Battery className="w-4.5 h-4.5 stroke-[2.2]" />
      </div>
    </div>
  );
}

export function CrownSvg({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 64 48" className={className} fill="none">
      <defs>
        <linearGradient id="crownGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF08A" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <path
        d="M8 38L4 14L20 24L32 6L44 24L60 14L56 38H8Z"
        fill="url(#crownGold)"
        stroke="#FEF08A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="8" y="38" width="48" height="6" rx="3" fill="#D97706" stroke="#FEF08A" strokeWidth="1.5" />
      <circle cx="32" cy="6" r="3.5" fill="#FDE047" />
      <circle cx="4" cy="13" r="3" fill="#FDE047" />
      <circle cx="60" cy="13" r="3" fill="#FDE047" />
      <circle cx="32" cy="27" r="3.5" fill="#EF4444" stroke="#FEF08A" strokeWidth="1" />
      <circle cx="19" cy="30" r="2.5" fill="#3B82F6" stroke="#FEF08A" strokeWidth="1" />
      <circle cx="45" cy="30" r="2.5" fill="#22C55E" stroke="#FEF08A" strokeWidth="1" />
    </svg>
  );
}

export function LudoCrestLogo({ compact = false }) {
  return (
    <div className={`relative flex flex-col items-center select-none ${compact ? 'scale-90' : ''}`}>
      <div className="relative -mb-2 z-10 animate-pulse-glow">
        <CrownSvg className="w-14 h-11" />
      </div>
      <div className="relative flex items-center justify-center">
        <span className="text-amber-300/80 text-xl mr-1">🌿</span>
        <h1
          className="font-display text-4xl font-extrabold tracking-wider uppercase leading-none"
          style={{
            background: 'linear-gradient(180deg, #FFF7AE 0%, #FBBF24 55%, #D97706 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 4px 0 #1e1b4b) drop-shadow(0 0 16px rgba(251,191,36,0.55))',
          }}
        >
          LUDO
        </h1>
        <span className="text-amber-300/80 text-xl ml-1 -scale-x-100">🌿</span>
      </div>
      <div className="relative -mt-1 px-5 py-1 rounded-full bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-2 border-amber-300 shadow-[0_6px_16px_rgba(220,38,38,0.65)]">
        <span className="font-display text-sm font-bold tracking-widest text-white uppercase drop-shadow">
          GAME CHANGERS
        </span>
      </div>
    </div>
  );
}

export function Dice3D({ className = 'w-11 h-11', red = false }) {
  return (
    <div
      className={`${className} rounded-xl relative shadow-[0_8px_18px_rgba(0,0,0,0.6)] border border-white/60 flex items-center justify-center ${
        red
          ? 'bg-gradient-to-br from-red-400 via-red-600 to-red-800'
          : 'bg-gradient-to-br from-white via-slate-100 to-indigo-200'
      }`}
    >
      <div className="grid grid-cols-3 gap-1 w-3/5 h-3/5 place-items-center">
        <span className={`w-1.5 h-1.5 rounded-full ${red ? 'bg-white' : 'bg-slate-900'}`} />
        <span />
        <span className={`w-1.5 h-1.5 rounded-full ${red ? 'bg-white' : 'bg-slate-900'}`} />
        <span />
        <span className={`w-1.5 h-1.5 rounded-full ${red ? 'bg-white' : 'bg-slate-900'}`} />
        <span />
        <span className={`w-1.5 h-1.5 rounded-full ${red ? 'bg-white' : 'bg-slate-900'}`} />
        <span />
        <span className={`w-1.5 h-1.5 rounded-full ${red ? 'bg-white' : 'bg-slate-900'}`} />
      </div>
    </div>
  );
}

export function LudoPawn({ color = 'blue', size = 'md' }) {
  const colors = {
    blue: 'from-sky-300 via-blue-500 to-blue-800 border-sky-200',
    red: 'from-rose-300 via-red-500 to-red-800 border-rose-200',
    yellow: 'from-yellow-200 via-amber-400 to-amber-700 border-yellow-100',
    green: 'from-emerald-300 via-green-500 to-green-800 border-emerald-200',
  };
  const dims = size === 'lg' ? { head: 'w-6 h-6', body: 'w-9 h-10' } : { head: 'w-4 h-4', body: 'w-6 h-7' };

  return (
    <div className="flex flex-col items-center drop-shadow-[0_6px_10px_rgba(0,0,0,0.65)]">
      <div className={`${dims.head} rounded-full bg-gradient-to-br ${colors[color]} border -mb-1.5 z-10`} />
      <div
        className={`${dims.body} bg-gradient-to-b ${colors[color]} border rounded-t-full rounded-b-xl`}
        style={{ clipPath: 'polygon(22% 0%, 78% 0%, 100% 100%, 0% 100%)' }}
      />
    </div>
  );
}

export function BottomBoardDecor({ showFourPawns = true }) {
  return (
    <div className="relative w-full h-24 overflow-hidden pointer-events-none select-none mt-auto shrink-0">
      {/* Glowing horizon */}
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-indigo-950 via-blue-900/50 to-transparent" />
      <div className="absolute inset-x-4 bottom-8 h-[2px] bg-gradient-to-r from-transparent via-amber-400/80 to-transparent shadow-[0_0_16px_#fbbf24]" />
      {/* Board perspective grid */}
      <div
        className="absolute inset-x-0 -bottom-4 h-16 opacity-85 border-t-2 border-amber-300/60"
        style={{
          background:
            'linear-gradient(90deg, #1d4ed8 0% 24%, #eab308 24% 48%, #22c55e 48% 72%, #dc2626 72% 100%)',
          transform: 'perspective(220px) rotateX(48deg)',
        }}
      />
      {/* Pawns & Dice */}
      <div className="relative z-10 flex items-end justify-between px-7 h-full pb-2">
        <div className="flex items-end gap-3">
          <LudoPawn color="blue" />
          {showFourPawns && <LudoPawn color="yellow" />}
        </div>
        <Dice3D className="w-12 h-12 -rotate-6 mb-0.5" />
        <div className="flex items-end gap-3">
          {showFourPawns && <LudoPawn color="green" />}
          <LudoPawn color="red" />
        </div>
      </div>
    </div>
  );
}

export function ScreenHeader({ title, accentWord, subtitle, onBack }) {
  return (
    <div className="relative pt-1 pb-3 px-4 flex flex-col items-center z-10">
      <div className="w-full flex items-center justify-between">
        {onBack ? (
          <button
            onClick={onBack}
            aria-label="Go back"
            className="w-9 h-9 rounded-full bg-indigo-900/70 border border-indigo-400/50 flex items-center justify-center text-white hover:border-amber-400 transition active:scale-95 shadow-lg"
          >
            <ArrowLeft className="w-4.5 h-4.5" />
          </button>
        ) : (
          <div className="w-9" />
        )}

        <div className="flex flex-col items-center">
          <CrownSvg className="w-9 h-7 -mb-0.5 animate-pulse-glow" />
          <h2 className="font-display text-xl font-bold tracking-wide text-white text-center leading-tight">
            {title}{' '}
            {accentWord && <span className="text-amber-400">{accentWord}</span>}
          </h2>
        </div>

        <div className="w-9 flex justify-end">
          <Dice3D className="w-7 h-7 rotate-12 opacity-90" />
        </div>
      </div>

      {subtitle && (
        <div className="flex items-center gap-2 mt-1 text-[11px] text-indigo-200/85 tracking-wider">
          <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-amber-400/60" />
          <span>{subtitle}</span>
          <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-amber-400/60" />
        </div>
      )}
    </div>
  );
}

export function BottomNav({ activeTab, onNavigate, onQuickCreate }) {
  const items = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'find-players', label: 'Players', icon: Users },
    { id: 'create-fab', label: '', icon: Plus, isFab: true },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="relative z-30 mt-auto shrink-0 bg-gradient-to-t from-[#08072b] via-[#100e4a]/95 to-[#17125c]/90 border-t border-indigo-400/35 px-3 pb-2.5 pt-1.5 backdrop-blur-md">
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.isFab) {
            return (
              <button
                key={item.id}
                onClick={onQuickCreate}
                aria-label="Create Challenge"
                className="-mt-7 w-14 h-14 rounded-full bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-700 border-2 border-amber-300 shadow-[0_0_22px_rgba(168,85,247,0.85)] flex items-center justify-center text-white hover:scale-105 active:scale-95 transition"
              >
                <Plus className="w-7 h-7 stroke-[2.8]" />
              </button>
            );
          }

          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl transition ${
                isActive ? 'text-amber-400' : 'text-indigo-200/75 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]' : ''}`} />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
