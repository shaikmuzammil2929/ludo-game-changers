import React, { useMemo, useState } from 'react';
import { Search, Users, Trophy } from 'lucide-react';
import { BottomBoardDecor, CrownSvg, ScreenHeader } from '../components/LudoDecor';

export function FindPlayersScreen({ players, onBack, onChallengePlayer }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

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

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div className="px-4 pb-3">
        <ScreenHeader
          title="Find"
          accentWord="Players"
          subtitle="Challenge • Play • Win"
          onBack={onBack}
        />

        {/* Search Input */}
        <div className="royal-input rounded-full px-4 py-2.5 flex items-center gap-2.5 mb-3">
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
        <div className="flex items-center gap-2 mb-3.5 overflow-x-auto no-scrollbar">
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
          {filtered.map((player) => (
            <div
              key={player.id}
              className="glass-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-13 h-13 rounded-full bg-gradient-to-br ${player.avatarBg} border-2 border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.35)] flex items-center justify-center font-display font-bold text-base text-white shrink-0`}
                >
                  {player.initials}
                </div>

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
                        player.online ? 'bg-emerald-400' : 'bg-indigo-300/70'
                      }`}
                    />
                    <span className={player.online ? 'text-emerald-300 font-medium' : 'text-indigo-200/80'}>
                      {player.statusText}
                    </span>
                  </div>

                  <p className="text-[11px] text-indigo-100/85 mt-0.5">
                    Win Rate: <span className="font-semibold text-white">{player.winRate}%</span> |{' '}
                    {player.games} Games
                  </p>
                </div>
              </div>

              <button
                onClick={() => onChallengePlayer(player)}
                className="gold-btn rounded-full px-4 py-2 text-xs font-extrabold shrink-0"
              >
                Challenge
              </button>
            </div>
          ))}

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
