import React, { useState } from 'react';
import {
  ShieldCheck,
  Users,
  Trophy,
  History,
  CheckCircle2,
  XCircle,
  Eye,
  Coins,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { PlayerAvatar, ScreenHeader } from '../components/LudoDecor';

export function AdminPanelScreen({
  players,
  matches,
  transactions,
  onBack,
  onApproveMatch,
  onRejectMatch,
  onRefreshData,
}) {
  const [tab, setTab] = useState('matches');
  const [previewImg, setPreviewImg] = useState(null);

  const pendingCount = matches.filter((m) => m.status === 'under_review').length;
  const totalVolume = matches.reduce((sum, m) => sum + Number(m.total || 0), 0);

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5 animate-screen-enter">
      <ScreenHeader
        title="Admin"
        accentWord="Panel"
        subtitle="Live Verification • Players • Ledger"
        onBack={onBack}
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-3 gap-2">
        <div className="glass-card-gold rounded-2xl p-2.5 text-center">
          <p className="text-[10px] text-indigo-200 uppercase font-semibold">Players</p>
          <p className="font-display text-xl font-extrabold text-white">{players.length}</p>
        </div>
        <div className="glass-card-gold rounded-2xl p-2.5 text-center">
          <p className="text-[10px] text-indigo-200 uppercase font-semibold">Pending</p>
          <p className="font-display text-xl font-extrabold text-amber-400">{pendingCount}</p>
        </div>
        <div className="glass-card-gold rounded-2xl p-2.5 text-center">
          <p className="text-[10px] text-indigo-200 uppercase font-semibold">Pool Vol</p>
          <p className="font-display text-xl font-extrabold text-emerald-400">₹{totalVolume}</p>
        </div>
      </div>

      {/* Refresh & Sub-Tabs */}
      <div className="flex items-center gap-1.5">
        <div className="grid grid-cols-3 gap-1.5 flex-1">
          {[
            { id: 'matches', label: 'Matches', icon: Trophy },
            { id: 'players', label: 'Players', icon: Users },
            { id: 'ledger', label: 'Ledger', icon: History },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1 transition ${
                  tab === t.id ? 'gold-btn' : 'glass-card text-white/90'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onRefreshData}
          aria-label="Sync Supabase"
          className="w-9 h-9 rounded-full glass-card flex items-center justify-center text-amber-400 hover:border-amber-400 transition shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Tab 1: Matches & Screenshot Verification */}
      {tab === 'matches' && (
        <div className="space-y-2.5">
          {matches.map((m) => {
            const isPending = m.status === 'under_review';
            return (
              <div
                key={m.id}
                className={`rounded-2xl p-3.5 space-y-2.5 ${
                  isPending ? 'glass-card-gold' : 'glass-card'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display text-sm font-bold text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-400" />
                      <span>
                        {m.id} • vs {m.opponent}
                      </span>
                    </p>
                    <p className="text-[11px] text-indigo-200 mt-0.5">
                      {m.mode} • Pool <span className="text-amber-300 font-bold">₹{m.total}</span>
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      isPending
                        ? 'bg-amber-400 text-slate-950'
                        : m.result === 'Won'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {isPending ? 'Under Review' : m.result}
                  </span>
                </div>

                {m.screenshotUrl && (
                  <div className="flex items-center justify-between bg-indigo-950/70 rounded-xl p-2 border border-indigo-400/25">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={m.screenshotUrl}
                        alt={`Screenshot ${m.id}`}
                        className="w-11 h-11 rounded-lg object-cover border border-amber-400/60 shrink-0"
                      />
                      <span className="text-[11px] text-indigo-100 truncate">
                        Cloudinary Screenshot Attached
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewImg(m.screenshotUrl)}
                      className="text-xs font-bold text-amber-300 flex items-center gap-1 shrink-0 px-2"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </div>
                )}

                {isPending && (
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onApproveMatch(m.id)}
                      className="rounded-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Winner</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectMatch(m.id)}
                      className="rounded-full py-2 bg-rose-600/85 hover:bg-rose-600 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: All Players */}
      {tab === 'players' && (
        <div className="space-y-2.5">
          {players.map((p) => (
            <div
              key={p.id}
              className="glass-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PlayerAvatar
                  name={p.name}
                  initials={p.initials}
                  gender={p.gender}
                  gradient={p.avatarBg}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-white truncate">{p.name}</p>
                  <p className="text-[11px] text-indigo-200">
                    {p.id} • Win Rate {p.winRate}% • {p.games} Games
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                  <Coins className="w-3.5 h-3.5" />
                  ₹{Number(p.walletBalance ?? 1500).toLocaleString('en-IN')}
                </span>
                <p
                  className={`text-[10px] font-semibold ${
                    p.online ? 'text-emerald-400' : 'text-indigo-300/75'
                  }`}
                >
                  {p.online ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: All Transactions */}
      {tab === 'ledger' && (
        <div className="space-y-2">
          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="glass-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    txn.type === 'credit'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {txn.type === 'credit' ? (
                    <ArrowDownLeft className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{txn.title}</p>
                  <p className="text-[10px] text-indigo-200/80">
                    {txn.id} • {txn.date}
                  </p>
                </div>
              </div>
              <span
                className={`font-display text-sm font-bold shrink-0 ${
                  txn.type === 'credit' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {txn.type === 'credit' ? '+' : '-'}₹{txn.amount}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Full Screenshot Modal */}
      {previewImg && (
        <div
          onClick={() => setPreviewImg(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div className="glass-card-gold rounded-2xl p-3 max-w-sm w-full space-y-2.5">
            <img
              src={previewImg}
              alt="Full match screenshot"
              className="w-full rounded-xl object-contain max-h-[65vh]"
            />
            <button
              type="button"
              onClick={() => setPreviewImg(null)}
              className="gold-btn w-full rounded-full py-2.5 font-display text-sm font-bold"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
