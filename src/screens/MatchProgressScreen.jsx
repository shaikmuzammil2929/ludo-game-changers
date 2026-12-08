import React, { useRef } from 'react';
import { Trophy, Check, Clock, UploadCloud } from 'lucide-react';
import { BottomBoardDecor, ScreenHeader } from '../components/LudoDecor';

export function MatchProgressScreen({ onBack, onUploadScreenshot }) {
  const fileRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    onUploadScreenshot(file ? file.name : 'ludo-win-screenshot.png');
  };

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div className="px-4 pb-3 space-y-3.5">
        <ScreenHeader title="Match in" accentWord="Progress" onBack={onBack} />

        {/* Trophy + Ribbon */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <Trophy className="w-16 h-16 text-amber-400 drop-shadow-[0_0_22px_rgba(251,191,36,0.75)]" />
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <div className="-mt-2 px-7 py-1.5 rounded-xl bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-800 border border-amber-300/75 shadow-lg">
            <p className="font-display text-base font-extrabold text-white leading-tight">
              Waiting for
            </p>
            <p className="font-display text-lg font-extrabold text-amber-300 leading-tight">
              Screenshot
            </p>
          </div>

          <p className="text-xs text-indigo-100/90 mt-2.5 max-w-[290px] leading-relaxed">
            The match seems to be completed! Please upload the result screenshot to verify the winner.
          </p>
        </div>

        {/* 4-Step Checklist */}
        <div className="glass-card-gold rounded-2xl p-4 space-y-2.5 text-sm">
          <div className="flex items-center gap-3 pb-2 border-b border-indigo-400/20">
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Challenge Created</span>
          </div>

          <div className="flex items-center gap-3 pb-2 border-b border-indigo-400/20">
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Game Played (External Ludo App)</span>
          </div>

          <div className="flex items-center gap-3 pb-2 border-b border-indigo-400/20">
            <span className="w-6 h-6 rounded-full border-2 border-amber-400 bg-amber-400/15 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <span className="text-amber-300 font-bold">Waiting for Screenshot Upload</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full border border-indigo-300/50 bg-indigo-900/60 shrink-0" />
            <span className="text-indigo-200/80 font-medium">Result Verification</span>
          </div>
        </div>

        {/* Hidden File Input + Upload CTA */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => onUploadScreenshot('ludo-win-screenshot.png')}
          className="gold-btn w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2.5"
        >
          <UploadCloud className="w-6 h-6 stroke-[2.4]" />
          <span>Upload Screenshot</span>
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full text-center text-xs text-amber-300 underline font-medium"
        >
          Or choose an image from device gallery
        </button>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
