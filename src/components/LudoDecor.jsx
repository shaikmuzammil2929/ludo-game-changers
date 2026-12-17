import React from 'react';
import { ArrowLeft, Home, Users, Plus, Wallet, Layers } from 'lucide-react';

export function CrownSvg({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 64 48" className={className} fill="none">
      <defs>
        <linearGradient id="crownGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7AE" />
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

export function GoldCoins3D({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="coinTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7AE" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="coinSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      {/* Back stack */}
      <ellipse cx="24" cy="48" rx="15" ry="6" fill="url(#coinSide)" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="24" cy="42" rx="15" ry="6" fill="url(#coinSide)" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="24" cy="36" rx="15" ry="6" fill="url(#coinSide)" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="24" cy="30" rx="15" ry="6" fill="url(#coinTop)" stroke="#FEF08A" strokeWidth="1.4" />
      {/* Front stack */}
      <ellipse cx="40" cy="52" rx="15" ry="6" fill="url(#coinSide)" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="40" cy="46" rx="15" ry="6" fill="url(#coinSide)" stroke="#FEF08A" strokeWidth="1.2" />
      <ellipse cx="40" cy="40" rx="15" ry="6" fill="url(#coinTop)" stroke="#FEF08A" strokeWidth="1.4" />
      <text x="40" y="42.5" textAnchor="middle" fill="#92400E" fontSize="9" fontWeight="900">
        ₹
      </text>
    </svg>
  );
}

export function GoldTrophy3D({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <defs>
        <linearGradient id="trophyG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7AE" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Handles */}
      <path d="M18 14H10C8 24 12 30 20 30" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M46 14H54C56 24 52 30 44 30" stroke="#FBBF24" strokeWidth="3.5" strokeLinecap="round" />
      {/* Cup */}
      <path d="M18 10H46V24C46 33 40 40 32 40C24 40 18 33 18 24V10Z" fill="url(#trophyG)" stroke="#FEF08A" strokeWidth="1.6" />
      {/* Star */}
      <path d="M32 17L34.2 21.6L39.2 22.3L35.6 25.8L36.5 30.8L32 28.4L27.5 30.8L28.4 25.8L24.8 22.3L29.8 21.6L32 17Z" fill="#FFF7AE" />
      {/* Stem & Base */}
      <rect x="29" y="40" width="6" height="9" fill="#D97706" />
      <rect x="20" y="49" width="24" height="6" rx="2.5" fill="url(#trophyG)" stroke="#FEF08A" strokeWidth="1.3" />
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
        <span className="text-amber-300/90 text-xl mr-1">🌿</span>
        <h1
          className="font-display text-4xl font-extrabold tracking-wider uppercase leading-none"
          style={{
            background: 'linear-gradient(180deg, #FFF7AE 0%, #FBBF24 55%, #D97706 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 4px 0 #1e1b4b) drop-shadow(0 0 18px rgba(251,191,36,0.6))',
          }}
        >
          LUDO
        </h1>
        <span className="text-amber-300/90 text-xl ml-1 -scale-x-100">🌿</span>
      </div>
      <div className="relative -mt-1 px-5 py-1 rounded-full bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-2 border-amber-300 shadow-[0_6px_18px_rgba(220,38,38,0.7)]">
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
      className={`${className} rounded-xl relative shadow-[0_10px_22px_rgba(0,0,0,0.65)] border border-white/75 flex items-center justify-center ${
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
    <div className="flex flex-col items-center drop-shadow-[0_6px_10px_rgba(0,0,0,0.7)]">
      <div className={`${dims.head} rounded-full bg-gradient-to-br ${colors[color]} border -mb-1.5 z-10`} />
      <div
        className={`${dims.body} bg-gradient-to-b ${colors[color]} border rounded-t-full rounded-b-xl`}
        style={{ clipPath: 'polygon(22% 0%, 78% 0%, 100% 100%, 0% 100%)' }}
      />
    </div>
  );
}

export function PlayerAvatar({ name = 'Muzammil', initials = 'MU', gender = 'male', gradient = 'from-blue-500 to-indigo-700', size = 'md' }) {
  const dims =
    size === 'lg'
      ? 'w-20 h-20 text-xl'
      : size === 'sm'
      ? 'w-11 h-11 text-sm'
      : 'w-14 h-14 text-base';

  const hairColor = gender === 'female' ? '#1e1b4b' : '#0f172a';
  const skinColor = '#f1c29b';
  const shirtColor = gender === 'female' ? '#ec4899' : '#2563eb';

  return (
    <div
      title={name}
      className={`${dims} rounded-full bg-gradient-to-br ${gradient} border-2 border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.45)] overflow-hidden flex items-center justify-center shrink-0 relative`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full">
        <rect width="64" height="64" fill="transparent" />
        {/* Shoulders */}
        <path d="M12 64C12 49 21 44 32 44C43 44 52 49 52 64Z" fill={shirtColor} />
        {/* Hair Back for female */}
        {gender === 'female' && <circle cx="32" cy="27" r="16" fill={hairColor} />}
        {/* Head */}
        <circle cx="32" cy="27" r="12.5" fill={skinColor} />
        {/* Hair Top */}
        <path d="M19 25C20 15 27 12 33 12C40 12 45 16 45 24C41 19 35 18 29 19C24 20 21 22 19 25Z" fill={hairColor} />
        {/* Eyes & Smile */}
        <circle cx="27.5" cy="27" r="1.6" fill="#0f172a" />
        <circle cx="36.5" cy="27" r="1.6" fill="#0f172a" />
        <path d="M27.5 32.5C29.5 34.5 34.5 34.5 36.5 32.5" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </svg>
      <span className="sr-only">{initials}</span>
    </div>
  );
}

export function LudoBoardHeroArt() {
  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <CrownSvg className="w-12 h-9 -mb-2 z-20 animate-pulse-glow" />
      <div className="relative w-32 h-24 flex items-center justify-center">
        {/* Perspective Ludo Board */}
        <div
          className="w-28 h-20 rounded-xl border-2 border-amber-300/80 shadow-[0_10px_25px_rgba(0,0,0,0.75)] grid grid-cols-2 grid-rows-2 overflow-hidden"
          style={{ transform: 'perspective(180px) rotateX(34deg) rotateZ(-8deg)' }}
        >
          <div className="bg-blue-600 border border-white/40 p-1.5 grid grid-cols-2 gap-1">
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
          </div>
          <div className="bg-red-600 border border-white/40 p-1.5 grid grid-cols-2 gap-1">
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
          </div>
          <div className="bg-green-600 border border-white/40 p-1.5 grid grid-cols-2 gap-1">
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
          </div>
          <div className="bg-amber-400 border border-white/40 p-1.5 grid grid-cols-2 gap-1">
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
            <span className="rounded-full bg-white/90" />
          </div>
        </div>

        {/* Floating Pawns + Dice */}
        <div className="absolute inset-0 flex items-center justify-center gap-1 z-10">
          <div className="animate-float-slow">
            <LudoPawn color="blue" />
          </div>
          <div className="animate-float-reverse">
            <Dice3D className="w-10 h-10 -rotate-12" />
          </div>
          <div className="animate-float-slow">
            <LudoPawn color="red" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function BottomBoardDecor({ showFourPawns = true }) {
  return (
    <div className="relative w-full h-22 overflow-hidden pointer-events-none select-none mt-auto shrink-0">
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-indigo-950 via-blue-900/55 to-transparent" />
      <div className="absolute inset-x-4 bottom-8 h-[2px] bg-gradient-to-r from-transparent via-amber-400/90 to-transparent shadow-[0_0_18px_#fbbf24]" />
      <div
        className="absolute inset-x-0 -bottom-4 h-16 opacity-90 border-t-2 border-amber-300/70"
        style={{
          background:
            'linear-gradient(90deg, #1d4ed8 0% 24%, #eab308 24% 48%, #22c55e 48% 72%, #dc2626 72% 100%)',
          transform: 'perspective(220px) rotateX(48deg)',
        }}
      />
      <div className="relative z-10 flex items-end justify-between px-7 h-full pb-2">
        <div className="flex items-end gap-3 animate-float-slow">
          <LudoPawn color="blue" />
          {showFourPawns && <LudoPawn color="yellow" />}
        </div>
        <div className="animate-float-reverse">
          <Dice3D className="w-11 h-11 -rotate-6 mb-0.5" />
        </div>
        <div className="flex items-end gap-3 animate-float-slow">
          {showFourPawns && <LudoPawn color="green" />}
          <LudoPawn color="red" />
        </div>
      </div>
    </div>
  );
}

export function ConfettiBurst() {
  const pieces = [
    { left: '8%', color: 'bg-amber-400', delay: '0s' },
    { left: '18%', color: 'bg-pink-400', delay: '0.3s' },
    { left: '28%', color: 'bg-sky-400', delay: '0.7s' },
    { left: '42%', color: 'bg-emerald-400', delay: '0.2s' },
    { left: '58%', color: 'bg-amber-300', delay: '0.5s' },
    { left: '72%', color: 'bg-purple-400', delay: '0.1s' },
    { left: '85%', color: 'bg-rose-400', delay: '0.6s' },
    { left: '92%', color: 'bg-yellow-300', delay: '0.4s' },
  ];
  return (
    <div className="absolute inset-x-0 top-0 h-56 overflow-hidden pointer-events-none z-20">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            animation: `confettiFall 2.8s linear ${p.delay} infinite`,
          }}
          className={`absolute top-0 w-2.5 h-3.5 rounded-sm ${p.color} opacity-90`}
        />
      ))}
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
            className="w-9 h-9 rounded-full bg-indigo-900/75 border border-indigo-400/55 flex items-center justify-center text-white hover:border-amber-400 transition active:scale-95 shadow-lg"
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

        <div className="w-9 flex justify-end animate-float-slow">
          <Dice3D className="w-7 h-7 rotate-12 opacity-95" />
        </div>
      </div>

      {subtitle && (
        <div className="flex items-center gap-2 mt-1 text-[11px] text-indigo-200/90 tracking-wider">
          <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-amber-400/70" />
          <span>{subtitle}</span>
          <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-amber-400/70" />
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
    { id: 'available-challenges', label: 'Available\nChallenges', icon: Layers },
  ];

  return (
    <div className="w-full bg-gradient-to-t from-[#070626] via-[#100e4a]/98 to-[#1a1466]/95 border-t border-indigo-400/40 px-3 pb-2.5 pt-1.5 backdrop-blur-md shadow-[0_-10px_30px_rgba(0,0,0,0.65)]">
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.isFab) {
            return (
              <button
                key={item.id}
                onClick={onQuickCreate}
                aria-label="Create Challenge"
                className="-mt-7 w-14 h-14 rounded-full bg-gradient-to-b from-violet-400 via-purple-600 to-indigo-800 border-2 border-amber-300 shadow-[0_0_24px_rgba(168,85,247,0.9)] flex items-center justify-center text-white hover:scale-105 active:scale-95 transition"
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
                isActive
                  ? 'text-amber-400 scale-105'
                  : 'text-indigo-200/75 hover:text-white'
              }`}
            >
              <Icon
                className={`w-5 h-5 ${
                  isActive ? 'drop-shadow-[0_0_10px_rgba(251,191,36,0.85)]' : ''
                }`}
              />
              <span className="text-[10px] font-semibold leading-tight text-center whitespace-pre-line">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
