import React, { useEffect } from 'react';
import { Shield, Check, Clock, Trophy, Gamepad2, Coins } from 'lucide-react';
import { BottomBoardDecor, ScreenHeader } from '../components/LudoDecor';

export function AdminVerificationScreen({
  matchId,
  matchType,
  stake,
  onBack,
  onVerified,
}) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onVerified();
    }, 2600);
    return () => clearTimeout(timer);
  }, [onVerified]);

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader title="Admin" accentWord="Verification" onBack={onBack} />

        {/* Gold Shield */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-blue-500 to-indigo-700 border-2 border-amber-300 shadow-[0_0_26px_rgba(251,191,36,0.55)] flex items-center justify-center relative">
              <Shield className="w-9 h-9 text-white" />
              <span className="w-6 h-6 rounded-full bg-amber-400 border border-white flex items-center justify-center absolute -bottom-1 -right-1">
                <Check className="w-3.5 h-3.5 text-slate-950 stroke-[3]" />
              </span>
            </div>
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <h3 className="font-display text-2xl font-extrabold text-amber-400 mt-2">
            Under Review
          </h3>
          <p className="text-xs text-indigo-100/90 max-w-[270px] mt-0.5">
            Our admin team is checking your match screenshot and result.
          </p>
        </div>

        {/* Verification Checklist */}
        <div className="glass-card-gold rounded-2xl p-3.5 space-y-2 text-xs">
          <div className="text-center font-display text-sm font-bold text-white pb-1 border-b border-indigo-400/25">
            Verification Checklist
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Screenshot Uploaded</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Match Details Verified</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full border border-amber-400 bg-amber-400/15 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <span className="text-amber-300 font-semibold">Admin Review in Progress</span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full border border-indigo-300/40 bg-indigo-900/60 shrink-0" />
            <span className="text-indigo-200/80">Result Confirmation</span>
          </div>
        </div>

        {/* Match Details */}
        <div className="glass-card rounded-2xl p-3.5 space-y-2 text-xs">
          <div className="text-center font-display text-sm font-bold text-white pb-1 border-b border-indigo-400/25">
            Match Details
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-indigo-100">
              <Trophy className="w-4 h-4 text-amber-400" /> Match ID
            </span>
            <span className="font-display font-bold text-amber-400">{matchId}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-indigo-100">
              <Gamepad2 className="w-4 h-4 text-white" /> Game Mode
            </span>
            <span className="font-semibold text-white">{matchType}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Your Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Opponent Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onVerified}
          className="w-full text-center text-xs text-indigo-100/85 hover:text-amber-300 transition"
        >
          This usually takes a few minutes. (Tap to view verified result)
        </button>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
