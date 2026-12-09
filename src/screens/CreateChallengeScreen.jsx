import React from 'react';
import { Gamepad2, ChevronDown, Coins, Users, ClipboardList, Check, Swords } from 'lucide-react';
import { BottomBoardDecor, ScreenHeader } from '../components/LudoDecor';
import { CHALLENGE_AMOUNTS, GAME_MODES } from '../data/mockData';

export function CreateChallengeScreen({
  matchType,
  stake,
  walletBalance,
  onChangeMatchType,
  onChangeStake,
  onBack,
  onCreate,
}) {
  const totalAmount = stake * 2;
  const insufficient = stake > walletBalance;

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader title="Create" accentWord="Challenge" onBack={onBack} />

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
              const selected = stake === amt;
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
            <span className="text-amber-300 font-semibold">₹{stake}</span> from you +{' '}
            <span className="text-amber-300 font-semibold">₹{stake}</span> from opponent
          </p>
        </div>

        {/* Challenge Rules */}
        <div className="glass-card rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ClipboardList className="w-4.5 h-4.5 text-amber-400" />
            <span>Challenge Rules</span>
          </div>
          <ul className="space-y-1.5 text-xs text-indigo-100/95">
            {[
              `Both players must pay ₹${stake} to join.`,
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

        {insufficient && (
          <p className="text-xs text-rose-400 text-center font-semibold">
            Insufficient wallet balance (₹{walletBalance.toFixed(2)}). Please choose a lower amount or add money.
          </p>
        )}

        <button
          type="button"
          disabled={insufficient}
          onClick={onCreate}
          className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Swords className="w-5 h-5 stroke-[2.5]" />
          <span>Create Challenge</span>
        </button>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
