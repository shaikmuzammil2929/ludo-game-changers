import React, { useEffect, useState } from 'react';
import { BottomBoardDecor, Dice3D, LudoCrestLogo } from '../components/LudoDecor';

export function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 4;
      });
    }, 70);

    const timer = setTimeout(() => {
      onComplete();
    }, 2200);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className="flex-1 flex flex-col items-center justify-between pt-6 pb-2 px-5 cursor-pointer select-none relative overflow-hidden"
    >
      {/* Floating corner dice */}
      <Dice3D className="w-11 h-11 absolute top-6 left-5 -rotate-12 animate-float-slow opacity-90" />
      <Dice3D className="w-11 h-11 absolute top-6 right-5 rotate-12 animate-float-slow opacity-90" />

      {/* Top Crest */}
      <div className="mt-4 flex flex-col items-center">
        <LudoCrestLogo />
      </div>

      {/* Hero Logo Artwork */}
      <div className="relative my-3 w-full max-w-[300px] flex flex-col items-center">
        <div className="absolute inset-0 bg-amber-400/20 blur-3xl rounded-full" />
        <div className="relative rounded-3xl overflow-hidden border-2 border-amber-400/70 shadow-[0_0_35px_rgba(251,191,36,0.35)]">
          <img
            src="/assets/logo.png"
            alt="Ludo Game Changers Logo"
            className="w-full h-auto object-cover"
          />
        </div>
      </div>

      {/* Loading Progress */}
      <div className="w-full max-w-[300px] flex flex-col items-center gap-2.5 my-2">
        <span className="font-display text-lg font-bold tracking-wide text-white drop-shadow">
          Loading...
        </span>
        <div className="w-full h-4 rounded-full bg-[#090933] border border-amber-400/75 p-0.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-400 transition-all duration-100 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-2.5 mt-1 text-xs font-semibold tracking-[0.22em] text-amber-300/95">
          <span className="h-[1px] w-8 bg-gradient-to-r from-transparent to-amber-400" />
          <span>PLAY • STRATEGIZE • WIN</span>
          <span className="h-[1px] w-8 bg-gradient-to-l from-transparent to-amber-400" />
        </div>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
