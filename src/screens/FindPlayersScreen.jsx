import React, { useMemo, useState } from 'react';
import { Search, Users, Trophy, Clock, CheckCircle2, XCircle, Swords } from 'lucide-react';
import { BottomBoardDecor, CrownSvg, PlayerAvatar, ScreenHeader } from '../components/LudoDecor';

export function FindPlayersScreen({
  players,
  challenges = [],
  currentUserEmail = '',
  onBack,
  onChallengePlayer,
  onAcceptIndividual,
  onRejectIndividual,
  onOpenMatch,
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  // Incoming individual challenges addressed specifically to currentUserEmail
  const receivedRequests = useMemo(() => {
    return challenges.filter(
      (c) =>
        c.challengeType === 'individual' &&
        c.status === 'waiting_opponent' &&
        c.targetOpponentEmail?.toLowerCase() === currentUserEmail?.toLowerCase()
    );
  }, [challenges, currentUserEmail]);

  const filtered = useMemo(() => {
    let list = players.filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.id.toLowerCase().includes(query.toLowerCase())
    );
    if (filter === 'online') {
      list = list.filter((p) => p.online);
    } else if (filter === 'top') {
      list = [...list].sort((a, b) => b.winRate - a.winRate);
    }
    return list;
  }, [players, query, filter]);

  const getLatestIndividualChallengeForPlayer = (playerEmail) => {
    if (!playerEmail || !currentUserEmail) return null;
    return challenges.find(
      (c) =>
        c.challengeType === 'individual' &&
        c.creatorEmail?.toLowerCase() === currentUserEmail.toLowerCase() &&
        c.targetOpponentEmail?.toLowerCase() === playerEmail.toLowerCase() &&
        c.status !== 'verified' &&
        c.status !== 'cancelled'
    );
  };

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader
          title="Find"
          accentWord="Players"
          subtitle="Challenge • Play • Win"
          onBack={onBack}
        />

        {/* Incoming Individual Challenge Requests */}
        {receivedRequests.length > 0 && (
          <div className="glass-card-gold rounded-2xl p-3.5 space-y-2.5">
            <p className="font-display text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Swords className="w-4 h-4" />
              <span>Received Challenge Requests ({receivedRequests.length})</span>
            </p>
            {receivedRequests.map((req) => (
              <div
                key={req.id}
                className="p-2.5 rounded-xl bg-indigo-950/75 border border-indigo-400/30 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-display font-bold text-white truncate">
                    {req.creator} challenged you!
                  </p>
                  <p className="text-[11px] text-amber-300 font-semibold">
                    Entry: ₹{req.stake} • {req.mode}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAcceptIndividual(req)}
                    className="px-3 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-display text-[11px] font-extrabold"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectIndividual(req)}
                    className="px-2.5 py-1.5 rounded-full bg-rose-600 text-white font-display text-[11px] font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search Input */}
        <div className="royal-input rounded-full px-4 py-2.5 flex items-center gap-2.5">
          <Search className="w-4.5 h-4.5 text-white/85 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search player by name or ID"
            className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition ${
              filter === 'all'
                ? 'gold-btn'
                : 'glass-card text-white/90 hover:border-amber-400/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>All Players</span>
          </button>

          <button
            onClick={() => setFilter('online')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition ${
              filter === 'online'
                ? 'gold-btn'
                : 'glass-card text-white/90 hover:border-amber-400/60'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span>Online Now</span>
          </button>

          <button
            onClick={() => setFilter('top')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition ${
              filter === 'top'
                ? 'gold-btn'
                : 'glass-card text-white/90 hover:border-amber-400/60'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Top Players</span>
          </button>
        </div>

        {/* Players List */}
        <div className="space-y-2.5">
          {filtered.map((player) => {
            const activeChallenge = getLatestIndividualChallengeForPlayer(player.email);
            const cStatus = activeChallenge?.status;

            return (
              <div
                key={player.id}
                className="glass-card rounded-2xl px-3.5 py-3 space-y-2 hover:border-amber-400/65 transition"
              >
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar
                      name={player.name}
                      initials={player.initials}
                      gender={player.gender}
                      gradient={player.avatarBg}
                    />

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-sm text-white truncate">
                          {player.name}
                        </span>
                        <CrownSvg className="w-4 h-3.5 shrink-0" />
                      </div>

                      <div className="flex items-center gap-1.5 text-xs mt-0.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            player.online ? 'bg-emerald-400 animate-pulse' : 'bg-indigo-300/70'
                          }`}
                        />
                        <span
                          className={
                            player.online ? 'text-emerald-300 font-medium' : 'text-indigo-200/80'
                          }
                        >
                          {player.statusText}
                        </span>
                      </div>

                      <p className="text-[11px] text-indigo-100/85 mt-0.5">
                        Win Rate: <span className="font-semibold text-white">{player.winRate}%</span>{' '}
                        | {player.games} Games
                      </p>
                    </div>
                  </div>

                  {!activeChallenge ? (
                    <button
                      onClick={() => onChallengePlayer(player)}
                      className="gold-btn btn-shimmer rounded-full px-4 py-2 text-xs font-extrabold shrink-0"
                    >
                      Challenge
                    </button>
                  ) : cStatus === 'rejected' ? (
                    <button
                      onClick={() => onChallengePlayer(player)}
                      className="gold-btn rounded-full px-3.5 py-1.5 text-[11px] font-extrabold shrink-0"
                    >
                      Challenge Again
                    </button>
                  ) : cStatus !== 'waiting_opponent' ? (
                    <button
                      onClick={() => onOpenMatch && onOpenMatch(activeChallenge)}
                      className="px-3.5 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-display text-[11px] font-extrabold shrink-0"
                    >
                      Play Match
                    </button>
                  ) : null}
                </div>

                {/* Individual Challenge Status Strip */}
                {activeChallenge && (
                  <div className="pt-2 border-t border-indigo-400/20 flex items-center justify-between text-[11px]">
                    {cStatus === 'waiting_opponent' && (
                      <>
                        <span className="text-amber-300 font-bold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Challenge Sent • ₹{activeChallenge.stake}
                        </span>
                        <span className="text-indigo-200">
                          Status: <strong className="text-amber-300">Pending</strong>
                        </span>
                      </>
                    )}
                    {(cStatus === 'ready_to_play' ||
                      cStatus === 'confirmed' ||
                      cStatus === 'in_progress' ||
                      cStatus === 'under_review') && (
                      <>
                        <span className="text-emerald-300 font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Challenge Accepted • ₹{activeChallenge.stake}
                        </span>
                        <span className="text-emerald-300 font-bold">Status: Accepted</span>
                      </>
                    )}
                    {cStatus === 'rejected' && (
                      <>
                        <span className="text-rose-300 font-bold flex items-center gap-1.5">
                          <XCircle className="w-3.5 h-3.5" />
                          Challenge Rejected
                        </span>
                        <span className="text-rose-300 font-bold">Status: Rejected</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="glass-card rounded-2xl p-6 text-center text-sm text-indigo-200">
              No players found matching &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
