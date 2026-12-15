import React, { useMemo, useState } from 'react';
import { Trophy, Medal, Coins, ChevronDown, ChevronUp, Award } from 'lucide-react';
import { CrownSvg, PlayerAvatar, ScreenHeader } from '../components/LudoDecor';

const PAGE_SIZE = 10;

export function LeaderboardScreen({ players, currentUser, transactions = [], onBack }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [expandedEmail, setExpandedEmail] = useState(null);

  // Strict ranking: gamesWon DESC -> totalEarnings DESC -> lastWinAt ASC
  const rankedPlayers = useMemo(() => {
    return [...players].sort((a, b) => {
      const winsDiff = (b.gamesWon || 0) - (a.gamesWon || 0);
      if (winsDiff !== 0) return winsDiff;
      const earnDiff = (b.totalEarnings || 0) - (a.totalEarnings || 0);
      if (earnDiff !== 0) return earnDiff;
      const aTime = a.lastWinAt ? new Date(a.lastWinAt).getTime() : Number.MAX_SAFE_INTEGER;
      const bTime = b.lastWinAt ? new Date(b.lastWinAt).getTime() : Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });
  }, [players]);

  const myIndex = rankedPlayers.findIndex(
    (p) => p.email?.toLowerCase() === currentUser.email?.toLowerCase()
  );
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const visiblePlayers = rankedPlayers.slice(0, visibleCount);
  const topThree = rankedPlayers.slice(0, 3);

  const getPlayerEarningsHistory = (email) =>
    transactions.filter(
      (t) =>
        t.userEmail?.toLowerCase() === email?.toLowerCase() &&
        t.type === 'credit' &&
        (t.category === 'earning' || t.title?.toLowerCase().includes('won'))
    );

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5 animate-screen-enter">
      <ScreenHeader
        title="Champion"
        accentWord="Leaderboard"
        subtitle="Ranked by Games Won & Earnings"
        onBack={onBack}
      />

      {/* Current User Rank Banner */}
      {currentUser?.email && (
        <div className="glass-card-gold rounded-2xl p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 font-display text-base font-extrabold flex items-center justify-center shrink-0">
              #{myRank || '—'}
            </div>
            <div>
              <p className="text-[11px] text-amber-200 font-semibold">Your Current Rank</p>
              <p className="font-display text-sm font-bold text-white">{currentUser.fullName || currentUser.name}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-display text-sm font-extrabold text-amber-300">
              {currentUser.gamesWon || 0} Wins
            </p>
            <p className="text-[11px] text-emerald-300 font-semibold">
              ₹{Number(currentUser.totalEarnings || 0).toLocaleString('en-IN')} Earned
            </p>
          </div>
        </div>
      )}

      {/* Top 3 Podium Highlight */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-3 gap-2 pt-1">
          {topThree.map((p, idx) => {
            const rank = idx + 1;
            const ringColor =
              rank === 1
                ? 'border-amber-300 bg-gradient-to-b from-amber-500/25 to-indigo-950/90'
                : rank === 2
                ? 'border-slate-300 bg-gradient-to-b from-slate-400/20 to-indigo-950/90'
                : 'border-orange-400 bg-gradient-to-b from-orange-500/20 to-indigo-950/90';

            return (
              <div
                key={p.id || p.email}
                className={`rounded-2xl border p-2.5 flex flex-col items-center text-center ${ringColor}`}
              >
                {rank === 1 ? (
                  <CrownSvg className="w-6 h-5 -mb-1 animate-pulse-glow" />
                ) : (
                  <Medal
                    className={`w-5 h-5 mb-0.5 ${
                      rank === 2 ? 'text-slate-200' : 'text-amber-500'
                    }`}
                  />
                )}
                <PlayerAvatar
                  name={p.name}
                  initials={p.initials}
                  gender={p.gender}
                  gradient={p.avatarBg}
                  size="sm"
                />
                <span className="mt-1.5 font-display text-xs font-bold text-white truncate w-full">
                  {p.name}
                </span>
                <span className="text-[10px] font-bold text-amber-300">
                  {p.gamesWon || 0} Wins
                </span>
                <span className="text-[10px] text-emerald-300 font-semibold">
                  ₹{Number(p.totalEarnings || 0).toLocaleString('en-IN')}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Ranked List */}
      <div className="space-y-2.5">
        {visiblePlayers.length === 0 ? (
          <div className="glass-card rounded-2xl p-6 text-center space-y-2">
            <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
            <p className="font-display text-base font-bold text-white">No Rankings Yet</p>
            <p className="text-xs text-indigo-200">
              Complete challenges and win matches to appear on the live leaderboard!
            </p>
          </div>
        ) : (
          visiblePlayers.map((p, idx) => {
            const rank = idx + 1;
            const isExpanded = expandedEmail === p.email;
            const history = getPlayerEarningsHistory(p.email);

            return (
              <div
                key={p.id || p.email}
                className={`rounded-2xl p-3 transition ${
                  rank <= 3 ? 'glass-card-gold' : 'glass-card'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedEmail(isExpanded ? null : p.email)}
                  className="w-full flex items-center justify-between gap-2.5 text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg font-display text-xs font-extrabold flex items-center justify-center shrink-0 ${
                        rank === 1
                          ? 'bg-amber-400 text-slate-950'
                          : rank === 2
                          ? 'bg-slate-200 text-slate-950'
                          : rank === 3
                          ? 'bg-orange-400 text-slate-950'
                          : 'bg-indigo-900 text-indigo-200'
                      }`}
                    >
                      {rank}
                    </span>

                    <PlayerAvatar
                      name={p.name}
                      initials={p.initials}
                      gender={p.gender}
                      gradient={p.avatarBg}
                      size="sm"
                    />

                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-white truncate">
                        {p.fullName || p.name}
                      </p>
                      <p className="text-[11px] text-indigo-200/85 truncate">
                        @{p.name.toLowerCase()} • {p.id}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p className="font-display text-sm font-extrabold text-amber-300">
                        {p.gamesWon || 0} Wins
                      </p>
                      <p className="text-[11px] text-emerald-300 font-semibold flex items-center justify-end gap-1">
                        <Coins className="w-3 h-3" />
                        ₹{Number(p.totalEarnings || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-indigo-200" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-indigo-200" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-3 pt-2.5 border-t border-indigo-400/25 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-indigo-100">
                      <span className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-amber-400" /> Challenges Won
                      </span>
                      <span className="font-bold text-white">{p.challengesWon || p.gamesWon || 0}</span>
                    </div>

                    <p className="text-[11px] font-bold text-amber-300">Earnings History</p>
                    {history.length === 0 ? (
                      <p className="text-[11px] text-indigo-200/75">No verified earnings recorded yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {history.slice(0, 5).map((h) => (
                          <div
                            key={h.id}
                            className="flex items-center justify-between bg-indigo-950/65 rounded-lg px-2.5 py-1.5 text-[11px]"
                          >
                            <span className="text-white truncate pr-2">{h.title}</span>
                            <span className="text-emerald-400 font-bold shrink-0">+₹{h.amount}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {visibleCount < rankedPlayers.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          className="gold-btn w-full rounded-full py-2.5 font-display text-sm font-bold"
        >
          Load More Players
        </button>
      )}
    </div>
  );
}
