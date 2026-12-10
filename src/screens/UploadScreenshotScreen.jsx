import React from 'react';
import { ShieldCheck, Trophy, Coins, Clock, Home, Check } from 'lucide-react';
import { BottomBoardDecor, CrownSvg, GoldTrophy3D, ScreenHeader } from '../components/LudoDecor';

export function UploadScreenshotScreen({
  matchId,
  stake,
  screenshotUrl,
  onBack,
  onTrackVerification,
  onBackHome,
}) {
  const total = stake * 2;

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader title="Upload" accentWord="Screenshot" onBack={onBack} />

        {/* Success Shield */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 border-2 border-emerald-200 shadow-[0_0_24px_rgba(52,211,153,0.75)] flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <h3 className="font-display text-xl font-bold text-white mt-1.5 leading-tight">
            Screenshot Uploaded
          </h3>
          <p className="font-display text-2xl font-extrabold text-emerald-400 leading-tight">
            Successfully!
          </p>
          <p className="text-xs text-indigo-100/90 mt-1 max-w-[270px]">
            Your match screenshot has been uploaded to Cloudinary and sent for admin verification.
          </p>
        </div>

        {/* Uploaded Result Preview Card */}
        <div className="glass-card-gold rounded-2xl p-3 flex items-center justify-between gap-2">
          {screenshotUrl ? (
            <img
              src={screenshotUrl}
              alt="Uploaded match screenshot"
              className="w-16 h-16 rounded-xl object-cover border border-amber-300/70 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-600 via-emerald-500 to-red-500 border border-white/40 shrink-0" />
          )}
          <div className="text-center px-1">
            <CrownSvg className="w-7 h-5 mx-auto -mb-0.5" />
            <p className="font-display text-lg font-extrabold text-amber-300 leading-tight">
              You Won!
            </p>
            <p className="text-[11px] text-white/90 mb-1">Match ID: {matchId}</p>
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold">
              <Check className="w-3 h-3 stroke-[3]" /> OK
            </span>
          </div>
          <GoldTrophy3D className="w-12 h-12 shrink-0" />
        </div>

        {/* Match Summary */}
        <div className="glass-card rounded-2xl p-3.5 divide-y divide-indigo-400/20 text-xs">
          <div className="flex items-center justify-between pb-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Trophy className="w-4 h-4 text-amber-400" /> Match ID
            </span>
            <span className="font-display text-sm font-bold text-amber-400">{matchId}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Challenge Amount
            </span>
            <span className="font-bold text-amber-400">₹{total}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Your Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>
          <div className="flex items-center justify-between pt-2">
            <span className="flex items-center gap-2 text-indigo-100">
              <Coins className="w-4 h-4 text-amber-400" /> Opponent Amount
            </span>
            <span className="font-bold text-white">₹{stake}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onTrackVerification}
          className="w-full glass-card-gold rounded-2xl px-4 py-2.5 flex items-center gap-3 text-left hover:brightness-110 transition"
        >
          <Clock className="w-6 h-6 text-amber-400 shrink-0" />
          <div className="flex-1">
            <p className="font-display text-sm font-bold text-amber-300">Status: Under Review</p>
            <p className="text-[11px] text-white/90">Tap to track admin verification →</p>
          </div>
        </button>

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
