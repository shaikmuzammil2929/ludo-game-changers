import React, { useState } from 'react';
import {
  Wallet,
  Plus,
  Landmark,
  ArrowDownLeft,
  ArrowUpRight,
  Trophy,
  LogOut,
  ShieldCheck,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { CrownSvg, PlayerAvatar, ScreenHeader } from '../components/LudoDecor';

export function WalletScreen({
  user,
  initialMode = 'overview',
  transactions,
  onBack,
  onAddMoney,
  onWithdraw,
}) {
  const [tab, setTab] = useState(initialMode);
  const [amount, setAmount] = useState(500);
  const [upiId, setUpiId] = useState('muzammil@upi');
  const [message, setMessage] = useState('');

  const presets = [100, 250, 500, 1000, 2000];

  const handleAction = () => {
    const val = Number(amount);
    if (!val || val <= 0) {
      setMessage('Enter a valid amount.');
      return;
    }
    if (tab === 'add') {
      onAddMoney(val);
      setMessage(`₹${val} added to your wallet!`);
    } else if (tab === 'withdraw') {
      if (val > user.walletBalance) {
        setMessage('Insufficient balance for withdrawal.');
        return;
      }
      onWithdraw(val);
      setMessage(`₹${val} withdrawal requested to ${upiId}!`);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5">
      <ScreenHeader title="My" accentWord="Wallet" onBack={onBack} />

      <div className="glass-card-gold rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-indigo-200">Available Balance</p>
          <p className="font-display text-3xl font-extrabold text-amber-400">
            ₹{user.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <Wallet className="w-10 h-10 text-amber-400" />
      </div>

      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: 'overview', label: 'Transactions' },
          { id: 'add', label: 'Add Money' },
          { id: 'withdraw', label: 'Withdraw' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              setMessage('');
            }}
            className={`py-2 rounded-full text-xs font-bold transition ${
              tab === t.id ? 'gold-btn' : 'glass-card text-white/90'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== 'overview' ? (
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <p className="font-display text-sm font-bold text-white flex items-center gap-2">
            {tab === 'add' ? <Plus className="w-4 h-4 text-amber-400" /> : <Landmark className="w-4 h-4 text-amber-400" />}
            <span>{tab === 'add' ? 'Select Top-Up Amount' : 'Withdraw to UPI / Bank'}</span>
          </p>

          <div className="grid grid-cols-5 gap-1.5">
            {presets.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setAmount(p)}
                className={`py-2 rounded-xl text-xs font-bold ${
                  Number(amount) === p ? 'gold-btn' : 'royal-input text-white'
                }`}
              >
                ₹{p}
              </button>
            ))}
          </div>

          <div className="royal-input rounded-xl px-3.5 py-2.5 flex items-center gap-2">
            <span className="font-display font-bold text-amber-400">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-transparent w-full text-sm text-white focus:outline-none"
            />
          </div>

          {tab === 'withdraw' && (
            <div className="royal-input rounded-xl px-3.5 py-2.5">
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="Enter UPI ID"
                className="bg-transparent w-full text-sm text-white focus:outline-none"
              />
            </div>
          )}

          {message && (
            <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleAction}
            className="gold-btn w-full rounded-full py-3 font-display text-base font-bold"
          >
            {tab === 'add' ? 'Add Money Now' : 'Withdraw Now'}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="glass-card rounded-2xl px-3.5 py-3 flex items-center justify-between"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    txn.type === 'credit'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {txn.type === 'credit' ? (
                    <ArrowDownLeft className="w-5 h-5" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{txn.title}</p>
                  <p className="text-[11px] text-indigo-200/80">{txn.date}</p>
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
    </div>
  );
}

export function MyMatchesScreen({ matches, onBack, onStartChallenge }) {
  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3">
      <ScreenHeader title="My" accentWord="Matches" onBack={onBack} />

      <div className="space-y-2.5">
        {matches.map((m) => (
          <div key={m.id} className="glass-card rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">
                  {m.id} vs {m.opponent}
                </p>
                <p className="text-[11px] text-indigo-200">{m.mode} • {m.date}</p>
              </div>
            </div>

            <div className="text-right">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                  m.result === 'Won'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-rose-500/80 text-white'
                }`}
              >
                {m.result}
              </span>
              <p className="font-display text-xs font-bold text-amber-400 mt-1">
                Pool ₹{m.total}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onStartChallenge}
        className="gold-btn w-full rounded-full py-3.5 font-display text-base font-bold mt-2"
      >
        + New Challenge
      </button>
    </div>
  );
}

export function ProfileScreen({ user, onBack, onOpenAdmin, onLogout }) {
  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5 animate-screen-enter">
      <ScreenHeader title="Player" accentWord="Profile" onBack={onBack} />

      <div className="glass-card-gold rounded-2xl p-5 flex flex-col items-center text-center">
        <CrownSvg className="w-10 h-8 -mb-1.5 animate-pulse-glow" />
        <PlayerAvatar
          name={user.name}
          initials={user.name.slice(0, 2).toUpperCase()}
          size="lg"
        />
        <h3 className="font-display text-xl font-bold text-white mt-2">{user.fullName}</h3>
        <p className="text-xs text-amber-300 font-semibold">ID: {user.playerId}</p>
        <p className="text-xs text-indigo-200 mt-0.5">{user.email}</p>

        <div className="grid grid-cols-3 gap-2 w-full mt-4 pt-3 border-t border-indigo-400/25">
          <div>
            <p className="font-display text-lg font-extrabold text-amber-400">{user.winRate}%</p>
            <p className="text-[11px] text-indigo-200">Win Rate</p>
          </div>
          <div>
            <p className="font-display text-lg font-extrabold text-white">{user.totalGames}</p>
            <p className="text-[11px] text-indigo-200">Games</p>
          </div>
          <div>
            <p className="font-display text-lg font-extrabold text-emerald-400">
              ₹{user.walletBalance.toFixed(0)}
            </p>
            <p className="text-[11px] text-indigo-200">Balance</p>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-3.5 space-y-2.5 text-xs">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span className="text-white font-medium">KYC &amp; Fair-Play Verified</span>
        </div>
        <div className="flex items-center gap-3">
          <Award className="w-5 h-5 text-amber-400" />
          <span className="text-white font-medium">Royal Champion Tier</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenAdmin}
        className="gold-btn btn-shimmer w-full rounded-full py-3 font-display text-sm font-bold flex items-center justify-center gap-2"
      >
        <ShieldCheck className="w-4.5 h-4.5" />
        <span>Open Admin Panel</span>
      </button>

      <button
        type="button"
        onClick={onLogout}
        className="w-full rounded-full py-3 bg-rose-600/85 hover:bg-rose-600 border border-rose-300/50 font-display text-sm font-bold text-white flex items-center justify-center gap-2 transition"
      >
        <LogOut className="w-4.5 h-4.5" />
        <span>Logout</span>
      </button>
    </div>
  );
}
