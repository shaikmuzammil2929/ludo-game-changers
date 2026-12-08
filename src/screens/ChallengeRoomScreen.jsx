import React, { useState } from 'react';
import { Trophy, ChevronRight, QrCode, ScanLine, Share2, User } from 'lucide-react';
import { BottomBoardDecor, CrownSvg, ScreenHeader } from '../components/LudoDecor';
import { GAME_MODES } from '../data/mockData';

export function ChallengeRoomScreen({
  user,
  opponent,
  matchType,
  roomCode,
  onChangeMatchType,
  onChangeRoomCode,
  onBack,
  onShareCode,
}) {
  const [error, setError] = useState('');

  const handleCycleMode = () => {
    const idx = GAME_MODES.indexOf(matchType);
    onChangeMatchType(GAME_MODES[(idx + 1) % GAME_MODES.length]);
  };

  const handleContinue = () => {
    const code = roomCode.trim() || `LGC-${Math.floor(100000 + Math.random() * 900000)}`;
    if (!roomCode.trim()) {
      onChangeRoomCode(code);
    }
    setError('');
    onShareCode(code);
  };

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div className="px-4 pb-3 flex flex-col">
        <ScreenHeader title="Challenge" accentWord="Room" onBack={onBack} />

        {/* VS Arena */}
        <div className="flex items-center justify-between px-3 my-4">
          {/* You */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <CrownSvg className="w-10 h-8 mx-auto -mb-2 relative z-10" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-b from-indigo-800 to-indigo-950 border-2 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.4)] flex items-center justify-center">
                <User className="w-10 h-10 text-indigo-200" />
              </div>
            </div>
            <div className="-mt-2.5 px-6 py-1 rounded-lg bg-gradient-to-b from-blue-500 to-blue-700 border border-blue-300/60 shadow-lg">
              <span className="font-display text-sm font-bold text-white">{user.name}</span>
            </div>
          </div>

          {/* VS */}
          <div
            className="font-display text-4xl font-black italic tracking-tight"
            style={{
              background: 'linear-gradient(180deg, #FFF7AE 0%, #FBBF24 55%, #D97706 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 14px rgba(251,191,36,0.65))',
            }}
          >
            VS
          </div>

          {/* Opponent */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <CrownSvg className="w-10 h-8 mx-auto -mb-2 relative z-10" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-b from-indigo-800 to-indigo-950 border-2 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.4)] flex items-center justify-center font-display text-xl font-bold text-white">
                {opponent ? opponent.initials : <User className="w-10 h-10 text-indigo-200" />}
              </div>
            </div>
            <div className="-mt-2.5 px-4 py-1 rounded-lg bg-gradient-to-b from-purple-500 to-purple-800 border border-purple-300/60 shadow-lg max-w-[120px] truncate">
              <span className="font-display text-sm font-bold text-white">
                {opponent ? opponent.name : 'Opponent'}
              </span>
            </div>
          </div>
        </div>

        {/* Match Type Card */}
        <button
          type="button"
          onClick={handleCycleMode}
          className="glass-card-gold rounded-2xl px-4 py-3.5 flex items-center justify-between text-left mb-5 hover:brightness-110 transition"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <div className="border-l border-indigo-400/35 pl-3.5">
              <p className="text-xs text-indigo-200/85">Match Type</p>
              <p className="font-display text-base font-bold text-white">{matchType}</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-amber-400" />
        </button>

        {/* Room Code Input */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-amber-400" />
              <span className="font-display text-sm font-bold text-white">
                Enter Ludo room code
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChangeRoomCode(`LGC-${Math.floor(100000 + Math.random() * 900000)}`)}
              className="text-xs text-amber-300 underline font-semibold"
            >
              Auto-generate
            </button>
          </div>

          <div className="royal-input rounded-2xl px-4 py-3.5 flex items-center gap-3">
            <ScanLine className="w-5 h-5 text-indigo-300 shrink-0" />
            <input
              type="text"
              value={roomCode}
              onChange={(e) => onChangeRoomCode(e.target.value)}
              placeholder="Enter room code"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/65 focus:outline-none"
            />
          </div>
          {error && <p className="text-xs text-rose-400 mt-1.5 px-1">{error}</p>}
        </div>

        {/* Share Code CTA */}
        <button
          type="button"
          onClick={handleContinue}
          className="gold-btn w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2.5"
        >
          <Share2 className="w-5 h-5 stroke-[2.5]" />
          <span>Share Code</span>
        </button>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
