import React from 'react';
import { ShieldCheck, Gamepad2, Coins, Trophy, Play, ExternalLink, Info } from 'lucide-react';
import {
  BottomBoardDecor,
  CrownSvg,
  PlayerAvatar,
  ScreenHeader,
} from '../components/LudoDecor';

export function GameConfirmationScreen({
  user,
  opponent,
  matchType,
  stake,
  onBack,
  onOpenLudo,
}) {
  const opp = opponent || { name: 'Priya Sharma', initials: 'PS', gender: 'female', avatarBg: 'from-pink-500 to-purple-600' };
  const total = stake * 2;

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader title="Game" accentWord="Confirmation" onBack={onBack} />

        {/* Confirmed Shield Banner */}
        <div className="flex flex-col items-center text-center -mt-1">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-200 shadow-[0_0_24px_rgba(52,211,153,0.75)] flex items-center justify-center animate-pulse">
              <ShieldCheck className="w-9 h-9 text-white stroke-[2.4]" />
            </div>
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <div className="mt-1.5 px-6 py-1 rounded-full bg-gradient-to-b from-amber-500/35 to-amber-700/45 border border-amber-400/80">
            <span className="font-display text-lg font-extrabold text-amber-300">
              Game Confirmed!
            </span>
          </div>
          <p className="text-xs text-white/95 mt-1 font-medium">
            Your Ludo challenge is now active.
          </p>
        </div>

        {/* VS Players */}
        <div className="flex items-center justify-between px-4">
          <div className="flex flex-col items-center">
            <CrownSvg className="w-8 h-6 -mb-1.5 z-10 animate-pulse-glow" />
            <PlayerAvatar
              name={user.name}
              initials={user.name.slice(0, 2).toUpperCase()}
              size="md"
            />
            <span className="-mt-2 px-4 py-0.5 rounded-md bg-blue-600 border border-blue-300/60 text-xs font-bold">
              You
            </span>
          </div>

          <span
            className="font-display text-3xl font-black italic animate-pulse-glow"
            style={{
              background: 'linear-gradient(180deg, #FFF7AE 0%, #FBBF24 55%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            VS
          </span>

          <div className="flex flex-col items-center">
            <CrownSvg className="w-8 h-6 -mb-1.5 z-10 animate-pulse-glow" />
            <PlayerAvatar
              name={opp.name}
              initials={opp.initials}
              gender={opp.gender || 'female'}
              gradient={opp.avatarBg || 'from-pink-500 to-purple-600'}
              size="md"
            />
            <span className="-mt-2 px-3 py-0.5 rounded-md bg-purple-600 border border-purple-300/60 text-xs font-bold max-w-[110px] truncate">
              {opp.name}
            </span>
            <span className="text-[11px] text-emerald-300 mt-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online
            </span>
          </div>
        </div>

        {/* Summary Card */}
        <div className="glass-card-gold rounded-2xl p-3.5 divide-y divide-indigo-400/25 text-xs">
          <div className="flex items-center justify-between pb-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Gamepad2 className="w-4.5 h-4.5 text-amber-400" /> Game Mode
            </span>
            <span className="font-bold text-white">{matchType}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4.5 h-4.5 text-amber-400" /> Your Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4.5 h-4.5 text-amber-400" /> Opponent Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="flex items-center gap-2 font-bold text-white">
              <Trophy className="w-4.5 h-4.5 text-amber-400" /> Total Challenge
            </span>
            <span className="gold-btn px-3.5 py-0.5 rounded-full font-display text-sm font-extrabold">
              ₹{total}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenLudo}
          className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-base font-bold flex items-center justify-center gap-2"
        >
          <Play className="w-5 h-5 fill-slate-900" />
          <span>Open Ludo App &amp; Play</span>
          <ExternalLink className="w-4.5 h-4.5" />
        </button>

        <p className="text-[11px] text-indigo-100/85 text-center flex items-center justify-center gap-1.5 px-2">
          <Info className="w-4 h-4 text-indigo-200 shrink-0" />
          <span>Play the match using the shared room code and complete the game.</span>
        </p>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
