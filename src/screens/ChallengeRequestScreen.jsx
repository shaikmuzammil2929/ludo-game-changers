import React, { useEffect } from 'react';
import { Check, Hourglass, Clock, Loader2 } from 'lucide-react';
import {
  BottomBoardDecor,
  CrownSvg,
  GoldCoins3D,
  PlayerAvatar,
  ScreenHeader,
} from '../components/LudoDecor';

export function ChallengeRequestScreen({ user, opponent, stake, onBack, onOpponentPaid }) {
  const opp = opponent || { name: 'Priya Sharma', initials: 'PS', gender: 'female', avatarBg: 'from-pink-500 to-purple-600' };
  const total = stake * 2;

  useEffect(() => {
    const timer = setTimeout(() => {
      onOpponentPaid();
    }, 2800);
    return () => clearTimeout(timer);
  }, [onOpponentPaid]);

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3.5">
        <ScreenHeader title="Challenge" accentWord="Request" onBack={onBack} />

        {/* VS Players */}
        <div className="flex items-center justify-between px-3 py-1">
          <div className="flex flex-col items-center">
            <div className="relative">
              <CrownSvg className="w-9 h-7 mx-auto -mb-2 relative z-10 animate-pulse-glow" />
              <PlayerAvatar
                name={user.name}
                initials={user.name.slice(0, 2).toUpperCase()}
                size="lg"
              />
            </div>
            <div className="-mt-2 px-5 py-0.5 rounded-lg bg-gradient-to-b from-blue-500 to-blue-700 border border-blue-300/60 shadow">
              <span className="font-display text-xs font-bold text-white">You</span>
            </div>
          </div>

          <div
            className="font-display text-4xl font-black italic animate-pulse-glow"
            style={{
              background: 'linear-gradient(180deg, #FFF7AE 0%, #FBBF24 55%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            VS
          </div>

          <div className="flex flex-col items-center">
            <div className="relative">
              <CrownSvg className="w-9 h-7 mx-auto -mb-2 relative z-10 animate-pulse-glow" />
              <PlayerAvatar
                name={opp.name}
                initials={opp.initials}
                gender={opp.gender || 'female'}
                gradient={opp.avatarBg || 'from-pink-500 to-purple-600'}
                size="lg"
              />
            </div>
            <div className="-mt-2 px-3.5 py-0.5 rounded-lg bg-gradient-to-b from-purple-500 to-purple-800 border border-purple-300/60 shadow max-w-[120px] truncate">
              <span className="font-display text-xs font-bold text-white">{opp.name}</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-300 mt-1 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Online</span>
            </div>
          </div>
        </div>

        {/* Challenge Amount Both Sides */}
        <div className="glass-card-gold rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-white">
            <GoldCoins3D className="w-6 h-6" />
            <span>
              Challenge Amount <span className="text-indigo-200 font-normal">(Both Sides)</span>
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex-1 glass-card rounded-xl p-2.5 text-center">
              <p className="text-[11px] text-indigo-200">Your Amount</p>
              <p className="font-display text-2xl font-extrabold text-amber-400 my-0.5">₹{stake}</p>
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[11px] font-extrabold">
                <Check className="w-3 h-3 stroke-[3]" /> Paid
              </span>
            </div>

            <span className="font-display text-2xl font-bold text-white">+</span>

            <div className="flex-1 glass-card rounded-xl p-2.5 text-center">
              <p className="text-[11px] text-indigo-200">Opponent Amount</p>
              <p className="font-display text-2xl font-extrabold text-amber-400 my-0.5">₹{stake}</p>
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
                <Hourglass className="w-3 h-3" /> Pending
              </span>
            </div>
          </div>

          <div className="text-center pt-1">
            <p className="text-xs font-semibold text-white/90">Total Amount</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-amber-400 text-xl">🌿</span>
              <p className="font-display text-3xl font-extrabold text-amber-400">₹{total}</p>
              <span className="text-amber-400 text-xl -scale-x-100">🌿</span>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="glass-card rounded-2xl px-4 py-3 flex items-center gap-3">
          <Clock className="w-7 h-7 text-amber-400 shrink-0" />
          <div>
            <p className="font-display text-sm font-bold text-amber-400">Status</p>
            <p className="text-xs text-white/95">Waiting for opponent to pay ₹{stake}...</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpponentPaid}
          className="w-full rounded-full py-3.5 bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-800 border border-violet-300/75 shadow-[0_8px_22px_rgba(124,58,237,0.55)] font-display text-base font-bold text-white flex items-center justify-center gap-2.5 active:scale-[0.98] transition"
        >
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Waiting for Payment</span>
        </button>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
