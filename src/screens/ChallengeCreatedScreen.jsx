import React, { useMemo, useState } from 'react';
import { CheckCircle2, Gamepad2, Coins, Calendar, Hourglass } from 'lucide-react';
import { ScreenHeader } from '../components/LudoDecor';
import { MiniLudoBoardIcon } from '../components/AdminCharts';

export function ChallengeCreatedScreen({
  challenges,
  currentUserEmail,
  onBack,
  onCreateNew,
  onOpenChallenge,
}) {
  const [filter, setFilter] = useState('all');

  const myCreated = useMemo(() => {
    const mine = challenges.filter(
      (c) => c.creatorEmail?.toLowerCase() === currentUserEmail?.toLowerCase()
    );
    if (filter === 'pending') return mine.filter((c) => c.status === 'waiting_opponent' || c.status === 'pending_payment');
    if (filter === 'accepted') return mine.filter((c) => c.status === 'ready_to_play' || c.status === 'confirmed' || c.status === 'in_progress' || c.status === 'under_review');
    if (filter === 'completed') return mine.filter((c) => c.status === 'verified');
    if (filter === 'cancelled') return mine.filter((c) => c.status === 'cancelled' || c.status === 'rejected');
    return mine;
  }, [challenges, currentUserEmail, filter]);

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5 animate-screen-enter">
      <ScreenHeader title="Create" accentWord="Challenge" onBack={onBack} />

      {/* Green Success Banner (image copy 33.png) */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-900/90 via-emerald-800/85 to-emerald-900/90 border border-emerald-400/80 shadow-[0_0_20px_rgba(16,185,129,0.3)] px-4 py-3 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-extrabold text-emerald-300">
            Challenge Created Successfully! 🎉
          </p>
          <p className="text-[11px] text-emerald-100/90">
            Waiting for an opponent to accept your challenge.
          </p>
        </div>
      </div>

      {/* My Created Challenges Section */}
      <div className="glass-card rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-amber-400" />
          <h3 className="font-display text-base font-bold text-white">
            My Created Challenges
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'accepted', label: 'Accepted' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold shrink-0 transition ${
                filter === t.id
                  ? 'gold-btn'
                  : 'bg-indigo-950/75 border border-indigo-400/35 text-indigo-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="space-y-2.5">
          {myCreated.length === 0 ? (
            <p className="text-xs text-indigo-200 text-center py-4">
              No challenges in this category yet.
            </p>
          ) : (
            myCreated.map((c) => {
              const isWaiting = c.status === 'waiting_opponent' || c.status === 'pending_payment';
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onOpenChallenge(c)}
                  className="w-full glass-card-gold rounded-2xl p-3 flex items-center justify-between gap-2.5 text-left hover:brightness-105 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MiniLudoBoardIcon className="w-12 h-12" />
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-display text-sm font-bold text-white truncate">
                        Challenge {c.id}
                      </p>
                      <p className="text-[11px] text-indigo-100 flex items-center gap-1 truncate">
                        <Gamepad2 className="w-3 h-3 text-sky-300 shrink-0" />
                        <span>{c.mode}</span>
                      </p>
                      <p className="text-xs font-bold text-amber-300 flex items-center gap-1">
                        <Coins className="w-3 h-3" /> ₹{c.stake} <span className="text-indigo-200 font-normal">(Each)</span>
                      </p>
                      <p className="text-[11px] text-indigo-100 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-indigo-300" />
                        <span>Room Code:</span>
                        <strong className="text-amber-300">{c.roomCode}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-extrabold flex items-center gap-1 ${
                        isWaiting
                          ? 'bg-amber-400 text-slate-950'
                          : c.status === 'verified'
                          ? 'bg-emerald-500 text-slate-950'
                          : c.status === 'cancelled' || c.status === 'rejected'
                          ? 'bg-rose-500 text-white'
                          : 'bg-sky-400 text-slate-950'
                      }`}
                    >
                      {isWaiting && <Hourglass className="w-3 h-3" />}
                      <span>
                        {isWaiting
                          ? 'Pending'
                          : c.status === 'verified'
                          ? 'Completed'
                          : c.status === 'cancelled' || c.status === 'rejected'
                          ? 'Cancelled'
                          : 'Accepted'}
                      </span>
                    </span>
                    <span className="text-[10px] text-indigo-200/80">
                      Created: {c.date}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Create New Challenge CTA */}
      <button
        type="button"
        onClick={onCreateNew}
        className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-base font-bold flex items-center justify-center gap-2"
      >
        <Gamepad2 className="w-5 h-5" />
        <span>Create New Challenge</span>
      </button>
    </div>
  );
}
