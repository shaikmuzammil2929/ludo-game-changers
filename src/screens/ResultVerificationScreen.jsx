import React from 'react';
import { Check, BarChart3, Coins, Wallet, Home, Trophy } from 'lucide-react';
import {
  BottomBoardDecor,
  ConfettiBurst,
  GoldTrophy3D,
  ScreenHeader,
} from '../components/LudoDecor';

export function ResultVerificationScreen({ matchId, stake, onBack, onBackHome }) {
  const total = stake * 2;

  return (
    <div className="flex-1 flex flex-col justify-between relative animate-screen-enter">
      <ConfettiBurst />

      <div className="px-4 pb-3 space-y-3 relative z-10">
        <ScreenHeader title="Result" accentWord="Verification" onBack={onBack} />

        {/* Winner Trophy + Ribbon */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <GoldTrophy3D className="w-18 h-18 animate-pulse-glow" />
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <div className="-mt-2 px-8 py-1 rounded-xl bg-gradient-to-b from-red-500 via-red-600 to-red-800 border-2 border-amber-300 shadow-[0_6px_20px_rgba(220,38,38,0.75)]">
            <span className="font-display text-xl font-black tracking-wider text-white">
              WINNER!
            </span>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
              <Check className="w-4 h-4 text-white stroke-[3]" />
            </span>
            <h3 className="font-display text-2xl font-extrabold text-emerald-400">
              Result Verified!
            </h3>
          </div>
          <p className="text-xs text-indigo-100/90 mt-0.5 max-w-[270px]">
            Your match result has been verified successfully by the admin.
          </p>
        </div>

        {/* Summary Card */}
        <div className="glass-card-gold rounded-2xl p-3.5 divide-y divide-indigo-400/20 text-xs">
          <div className="flex items-center justify-between pb-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Trophy className="w-4 h-4 text-amber-400" /> Match ID
            </span>
            <span className="font-display text-sm font-bold text-amber-400">{matchId}</span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <BarChart3 className="w-4 h-4 text-amber-400" /> Result
            </span>
            <span className="px-3 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-extrabold text-[11px]">
              Winner (You)
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Your Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Opponent Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="flex items-center gap-2 font-bold text-white">
              <Coins className="w-4 h-4 text-amber-400" /> Total Amount
            </span>
            <span className="gold-btn px-3.5 py-0.5 rounded-full font-display text-sm font-extrabold">
              ₹{total}
            </span>
          </div>
        </div>

        {/* Credited Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-900/90 via-emerald-700/85 to-emerald-900/90 border border-emerald-400/80 shadow-[0_0_24px_rgba(16,185,129,0.4)] px-4 py-3 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-emerald-100 font-medium">Amount Credited to Your Wallet</p>
            <p className="font-display text-2xl font-extrabold text-amber-300 leading-tight">
              ₹{total}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-base font-bold flex items-center justify-center gap-2"
        >
          <Home className="w-5 h-5" />
          <span>Back to Home</span>
        </button>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
