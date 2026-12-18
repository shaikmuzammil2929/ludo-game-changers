import React, { useState } from 'react';
import {
  Gamepad2,
  ChevronDown,
  Coins,
  Users,
  ClipboardList,
  Check,
  Swords,
  QrCode,
  Copy,
  Loader2,
} from 'lucide-react';
import { BottomBoardDecor, ScreenHeader } from '../components/LudoDecor';
import { CHALLENGE_AMOUNTS, GAME_MODES } from '../data/mockData';

export function CreateChallengeScreen({
  matchType,
  stake,
  roomCode,
  targetOpponent,
  walletBalance,
  onChangeMatchType,
  onChangeStake,
  onChangeRoomCode,
  onBack,
  onCreate,
}) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const safeStake = Number(stake) > 0 ? Number(stake) : 0;
  const totalAmount = safeStake * 2;
  const insufficient = safeStake <= 0 || safeStake > walletBalance;

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChangeRoomCode(text.trim());
    } catch {
      // Clipboard read not permitted; user can type/paste manually
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (insufficient) {
      setError(`Insufficient wallet balance (₹${Number(walletBalance || 0).toFixed(2)}).`);
      return;
    }
    const cleanCode = (roomCode || '').trim();
    if (cleanCode.length < 4) {
      setError('Please enter a valid Ludo Room Code (at least 4 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await onCreate(cleanCode);
    } catch (err) {
      setError(err?.message || 'Failed to create challenge. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader title="Create" accentWord="Challenge" onBack={onBack} />

        {targetOpponent && (
          <div className="glass-card-gold rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="text-indigo-100">Target Opponent</span>
            <span className="font-display font-bold text-amber-300">
              {targetOpponent.name} ({targetOpponent.id})
            </span>
          </div>
        )}

        {/* Game Mode */}
        <div className="glass-card rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Gamepad2 className="w-4.5 h-4.5 text-amber-400" />
            <span>Game Mode</span>
          </div>
          <div className="relative">
            <select
              value={matchType}
              onChange={(e) => onChangeMatchType(e.target.value)}
              className="w-full appearance-none royal-input rounded-xl pl-10 pr-9 py-2.5 text-sm font-semibold text-white focus:outline-none cursor-pointer"
            >
              {GAME_MODES.map((mode) => (
                <option key={mode} value={mode} className="bg-[#12104a] text-white">
                  {mode}
                </option>
              ))}
            </select>
            <Gamepad2 className="w-4.5 h-4.5 text-white/90 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-4.5 h-4.5 text-indigo-200 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Challenge Amount */}
        <div className="glass-card rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Coins className="w-4.5 h-4.5 text-amber-400" />
            <span>Challenge Amount (Per Player)</span>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {CHALLENGE_AMOUNTS.map((amt) => {
              const selected = Number(stake) === amt;
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => onChangeStake(amt)}
                  className={`relative py-2.5 rounded-xl font-display text-sm font-bold transition ${
                    selected
                      ? 'gold-btn scale-[1.03]'
                      : 'royal-input text-white hover:border-amber-400/60'
                  }`}
                >
                  {selected && (
                    <span className="absolute -top-1.5 -right-1 w-4.5 h-4.5 rounded-full bg-amber-300 border border-slate-900 flex items-center justify-center">
                      <Check className="w-3 h-3 text-slate-900 stroke-[3]" />
                    </span>
                  )}
                  ₹{amt}
                </button>
              );
            })}
          </div>

          {/* Manual Entry Amount */}
          <div className="royal-input rounded-xl px-3.5 py-2 flex items-center gap-2">
            <span className="font-display font-bold text-amber-400">₹</span>
            <input
              type="number"
              min="1"
              value={stake || ''}
              onChange={(e) => {
                const val = e.target.value;
                onChangeStake(val === '' ? '' : Math.max(0, Number(val)));
              }}
              placeholder="Or enter custom amount (₹)"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Total Challenge Amount */}
        <div className="glass-card-gold rounded-2xl p-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Users className="w-7 h-7 text-amber-400" />
            </div>
            <div className="border-l border-indigo-400/35 pl-3.5">
              <p className="text-xs font-semibold text-indigo-100/90">Total Challenge Amount</p>
              <p className="font-display text-3xl font-extrabold text-amber-400 leading-none mt-0.5">
                ₹{totalAmount}
              </p>
            </div>
          </div>
          <p className="text-xs text-center text-indigo-100/90 mt-2">
            <span className="text-amber-300 font-semibold">₹{safeStake}</span> from you +{' '}
            <span className="text-amber-300 font-semibold">₹{safeStake}</span> from opponent
          </p>
        </div>

        {/* Enter Room Code (image copy 34.png / 37.png) */}
        <div className="glass-card rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <QrCode className="w-4.5 h-4.5 text-amber-400" />
            <span>Enter Room Code</span>
          </div>
          <p className="text-[11px] text-indigo-200/85">
            Paste the Ludo room code of your match.
          </p>
          <div className="royal-input rounded-xl px-3.5 py-2.5 flex items-center gap-2">
            <input
              type="text"
              value={roomCode}
              onChange={(e) => onChangeRoomCode(e.target.value)}
              placeholder="Enter Room Code"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={handlePaste}
              title="Paste Room Code"
              className="text-indigo-200 hover:text-amber-300 transition shrink-0"
            >
              <Copy className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        {/* Challenge Rules */}
        <div className="glass-card rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ClipboardList className="w-4.5 h-4.5 text-amber-400" />
            <span>Challenge Rules</span>
          </div>
          <ul className="space-y-1.5 text-xs text-indigo-100/95">
            {[
              `Both players must pay ₹${safeStake} to join.`,
              'Play the match in an external Ludo app.',
              'Upload the winning screenshot.',
              `Winner takes ₹${totalAmount} (total amount).`,
            ].map((rule, idx) => (
              <li key={idx} className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 stroke-[3] shrink-0" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {(insufficient || error) && (
          <p className="text-xs text-rose-300 text-center font-semibold">
            {error || `Insufficient wallet balance (₹${Number(walletBalance || 0).toFixed(2)}). Please deposit first.`}
          </p>
        )}

        <button
          type="button"
          disabled={insufficient || submitting}
          onClick={handleSubmit}
          className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Swords className="w-5 h-5 stroke-[2.5]" />
          )}
          <span>{submitting ? 'Creating Challenge...' : 'Create Challenge'}</span>
        </button>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
