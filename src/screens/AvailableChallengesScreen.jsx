import React, { useMemo, useState } from 'react';
import {
  Layers,
  RefreshCw,
  Coins,
  Gamepad2,
  Clock,
  Swords,
  AlertCircle,
  Loader2,
  CheckCircle2,
  X,
} from 'lucide-react';
import { ScreenHeader } from '../components/LudoDecor';
import { MiniLudoBoardIcon } from '../components/AdminCharts';
import { CHALLENGE_AMOUNTS, GAME_MODES } from '../data/mockData';

export function AvailableChallengesScreen({
  challenges,
  currentUser,
  loading = false,
  onRefresh,
  onBack,
  onAcceptChallenge,
  onGoCreate,
}) {
  const [modeFilter, setModeFilter] = useState('All');
  const [amountFilter, setAmountFilter] = useState('All');
  const [confirmingChallenge, setConfirmingChallenge] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState('');

  // Only valid, waiting PUBLIC challenges created by OTHER users
  const joinable = useMemo(() => {
    return challenges.filter((c) => {
      const isPublic = c.challengeType !== 'individual' && !c.targetOpponentEmail;
      const isWaiting = c.status === 'waiting_opponent' && !c.opponentEmail && !c.opponent;
      const isOtherUser =
        c.creatorEmail?.toLowerCase() !== currentUser.email?.toLowerCase();
      if (!isPublic || !isWaiting || !isOtherUser) return false;
      if (modeFilter !== 'All' && c.mode !== modeFilter) return false;
      if (amountFilter !== 'All' && Number(c.stake) !== Number(amountFilter)) return false;
      return true;
    });
  }, [challenges, currentUser.email, modeFilter, amountFilter]);

  const handleConfirmAccept = async () => {
    if (!confirmingChallenge) return;
    setError('');
    if (Number(currentUser.walletBalance || 0) < Number(confirmingChallenge.stake)) {
      setError(
        `Insufficient balance (₹${Number(currentUser.walletBalance || 0).toFixed(2)}). Please deposit ₹${confirmingChallenge.stake} first.`
      );
      return;
    }

    setAccepting(true);
    try {
      await onAcceptChallenge(confirmingChallenge);
      setConfirmingChallenge(null);
    } catch (err) {
      setError(err?.message || 'Unable to accept challenge.');
    } finally {
      setAccepting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5 animate-screen-enter">
      <ScreenHeader
        title="Available"
        accentWord="Challenges"
        subtitle="Join Live Player Battles"
        onBack={onBack}
      />

      {/* Filter Bar + Refresh */}
      <div className="flex items-center gap-2">
        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="royal-input flex-1 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none"
        >
          <option value="All" className="bg-[#12104a]">All Game Types</option>
          {GAME_MODES.map((m) => (
            <option key={m} value={m} className="bg-[#12104a]">
              {m}
            </option>
          ))}
        </select>

        <select
          value={amountFilter}
          onChange={(e) => setAmountFilter(e.target.value)}
          className="royal-input rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none"
        >
          <option value="All" className="bg-[#12104a]">All ₹</option>
          {CHALLENGE_AMOUNTS.map((a) => (
            <option key={a} value={a} className="bg-[#12104a]">
              ₹{a}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh Available Challenges"
          className="w-9 h-9 rounded-xl glass-card flex items-center justify-center text-amber-400 hover:border-amber-400 transition shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/60 border border-rose-400/40 rounded-xl px-3 py-2 font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Challenges List */}
      {loading && joinable.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center space-y-2">
          <Loader2 className="w-7 h-7 text-amber-400 animate-spin mx-auto" />
          <p className="text-xs text-indigo-200">Loading live challenges...</p>
        </div>
      ) : joinable.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-center space-y-3">
          <Layers className="w-10 h-10 text-amber-400 mx-auto" />
          <p className="font-display text-base font-bold text-white">
            No Open Challenges Right Now
          </p>
          <p className="text-xs text-indigo-200/85">
            Be the first to create a challenge — other players will see it here immediately!
          </p>
          <button
            type="button"
            onClick={onGoCreate}
            className="gold-btn btn-shimmer rounded-full px-5 py-2.5 font-display text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Swords className="w-4 h-4" />
            <span>Create Challenge</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {joinable.map((c) => (
            <div
              key={c.id}
              className="glass-card-gold rounded-2xl p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MiniLudoBoardIcon className="w-11 h-11" />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-white truncate">
                      Challenge {c.id}
                    </p>
                    <p className="text-xs text-indigo-100 truncate">
                      Created by: <span className="font-bold text-amber-300">{c.creator}</span>
                    </p>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[10px] font-bold shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Waiting
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-indigo-400/25 text-xs">
                <div>
                  <p className="text-[10px] text-indigo-200">Entry Amount</p>
                  <p className="font-display text-sm font-extrabold text-amber-400 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" /> ₹{c.stake}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-indigo-200">Game Type</p>
                  <p className="font-semibold text-white text-[11px] truncate flex items-center gap-1">
                    <Gamepad2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                    <span className="truncate">{c.mode}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-indigo-200">Prize Pool</p>
                  <p className="font-display text-sm font-extrabold text-emerald-400">
                    ₹{c.total}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] text-indigo-200/80">Created: {c.date}</span>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setConfirmingChallenge(c);
                  }}
                  className="gold-btn btn-shimmer rounded-full px-4 py-2 font-display text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Accept Challenge</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Accept Challenge Confirmation Modal */}
      {confirmingChallenge && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="glass-card-gold rounded-2xl p-5 max-w-sm w-full space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                Confirm Acceptance
              </h3>
              <button
                type="button"
                onClick={() => setConfirmingChallenge(null)}
                className="p-1 rounded-full bg-white/10 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-indigo-950/75 border border-indigo-400/30 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-indigo-200">Challenge ID</span>
                <span className="font-bold text-amber-300">{confirmingChallenge.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-indigo-200">Creator</span>
                <span className="font-bold text-white">{confirmingChallenge.creator}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-indigo-200">Game Mode</span>
                <span className="font-bold text-white">{confirmingChallenge.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-indigo-200">Your Entry Fee</span>
                <span className="font-display font-extrabold text-amber-400">
                  ₹{confirmingChallenge.stake}
                </span>
              </div>
              <div className="flex justify-between border-t border-indigo-400/20 pt-1.5">
                <span className="text-indigo-200">Winner Prize Pool</span>
                <span className="font-display font-extrabold text-emerald-400">
                  ₹{confirmingChallenge.total}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-indigo-100/85">
              Room code will be unlocked immediately after your ₹{confirmingChallenge.stake} entry payment is verified.
            </p>

            {error && (
              <p className="text-xs text-rose-300 font-semibold text-center">{error}</p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmingChallenge(null)}
                className="py-2.5 rounded-full bg-white/10 text-white font-display text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={accepting}
                onClick={handleConfirmAccept}
                className="gold-btn btn-shimmer py-2.5 rounded-full font-display text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                {accepting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Pay ₹{confirmingChallenge.stake} &amp; Join</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
