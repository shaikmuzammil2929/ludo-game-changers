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
  CheckCircle2,
  Trash2,
  Star,
  Eye,
  Loader2,
  AlertCircle,
  Headphones,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { CrownSvg, PlayerAvatar, ScreenHeader } from '../components/LudoDecor';

export function WalletScreen({
  user,
  initialMode = 'withdraw',
  transactions = [],
  bankAccounts = [],
  withdrawals = [],
  onBack,
  onAddBankAccount,
  onSetDefaultBank,
  onDeleteBankAccount,
  onDeposit,
  onWithdraw,
}) {
  const [tab, setTab] = useState(
    initialMode === 'add' ? 'deposit' : initialMode === 'overview' ? 'transactions' : 'withdraw'
  );
  const [amount, setAmount] = useState(500);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [selectedBankId, setSelectedBankId] = useState(
    bankAccounts.find((b) => b.is_default)?.id || bankAccounts[0]?.id || ''
  );

  // Add Bank Account form state
  const [holderName, setHolderName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accNumber, setAccNumber] = useState('');
  const [confirmAccNumber, setConfirmAccNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accType, setAccType] = useState('Savings');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [proofPreview, setProofPreview] = useState(null);

  const presets = [100, 250, 500, 1000, 2000];
  const pendingCount = withdrawals.filter(
    (w) => w.status === 'pending' || w.status === 'processing'
  ).length;

  const activeBank =
    bankAccounts.find((b) => b.id === selectedBankId) ||
    bankAccounts.find((b) => b.is_default) ||
    bankAccounts[0] ||
    null;

  const handleSaveBank = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanAcc = accNumber.replace(/\s+/g, '');
    const cleanConfirm = confirmAccNumber.replace(/\s+/g, '');
    const cleanIfsc = ifscCode.trim().toUpperCase();

    if (holderName.trim().length < 2) {
      setError('Enter account holder name.');
      return;
    }
    if (bankName.trim().length < 2) {
      setError('Enter bank name.');
      return;
    }
    if (!/^\d{9,18}$/.test(cleanAcc)) {
      setError('Account number must be 9 to 18 digits.');
      return;
    }
    if (cleanAcc !== cleanConfirm) {
      setError('Account numbers do not match.');
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      setError('Enter a valid 11-character IFSC code (e.g., SBIN0007421).');
      return;
    }

    setLoading(true);
    try {
      const saved = await onAddBankAccount({
        accountHolder: holderName.trim(),
        bankName: bankName.trim(),
        accountNumber: cleanAcc,
        ifscCode: cleanIfsc,
        accountType: accType,
      });
      if (saved?.id) setSelectedBankId(saved.id);
      setHolderName('');
      setBankName('');
      setAccNumber('');
      setConfirmAccNumber('');
      setIfscCode('');
      setMessage('Bank account added and verified!');
      setTab('withdraw');
    } catch (err) {
      setError(err?.message || 'Failed to save bank account.');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawSubmit = async () => {
    setError('');
    setMessage('');
    const val = Number(amount);
    if (!val || val < 100) {
      setError('Minimum withdrawal amount is ₹100.');
      return;
    }
    if (val > user.walletBalance) {
      setError('Insufficient wallet balance.');
      return;
    }
    if (!activeBank) {
      setError('Please add a bank account first.');
      setTab('add-bank');
      return;
    }
    if (withdrawals.some((w) => w.status === 'pending')) {
      setError('You already have a pending withdrawal request.');
      return;
    }

    setLoading(true);
    try {
      await onWithdraw(val, activeBank);
      setMessage(`Withdrawal request of ₹${val} submitted to ${activeBank.bank_name}!`);
    } catch (err) {
      setError(err?.message || 'Withdrawal failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDepositSubmit = async () => {
    setError('');
    setMessage('');
    const val = Number(amount);
    if (!val || val < 10) {
      setError('Minimum deposit amount is ₹10.');
      return;
    }
    setLoading(true);
    try {
      await onDeposit(val, paymentMethod);
      setMessage(`₹${val} deposited via ${paymentMethod}!`);
    } catch (err) {
      setError(err?.message || 'Deposit failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3.5 animate-screen-enter">
      <ScreenHeader title="My" accentWord="Wallet" onBack={onBack} />

      {/* Main Balance Card */}
      <div className="glass-card-gold rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-indigo-200">Available Balance</p>
            <p className="font-display text-3xl font-extrabold text-amber-400">
              ₹{Number(user.walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <Wallet className="w-10 h-10 text-amber-400" />
        </div>

        <div className="grid grid-cols-4 gap-1.5 pt-2.5 border-t border-indigo-400/25 text-center">
          <div>
            <p className="font-display text-xs font-bold text-emerald-300">
              ₹{Number(user.totalEarnings || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-indigo-200/80">Earnings</p>
          </div>
          <div>
            <p className="font-display text-xs font-bold text-sky-300">
              ₹{Number(user.totalDeposits || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-indigo-200/80">Deposits</p>
          </div>
          <div>
            <p className="font-display text-xs font-bold text-amber-300">
              ₹{Number(user.totalWithdrawals || 0).toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-indigo-200/80">Withdrawn</p>
          </div>
          <div>
            <p className="font-display text-xs font-bold text-pink-300">{pendingCount}</p>
            <p className="text-[10px] text-indigo-200/80">Pending</p>
          </div>
        </div>
      </div>

      {/* Two Separate Independent Action Buttons: < ADD BANK ACCOUNT >  < WITHDRAW > */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setTab('add-bank');
            setError('');
            setMessage('');
          }}
          className={`py-2.5 px-3 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
            tab === 'add-bank'
              ? 'gold-btn'
              : 'glass-card text-white hover:border-amber-400/70'
          }`}
        >
          <Landmark className="w-4 h-4 shrink-0" />
          <span>Add Bank Account</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('withdraw');
            setError('');
            setMessage('');
          }}
          className={`py-2.5 px-3 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
            tab === 'withdraw'
              ? 'gold-btn'
              : 'glass-card text-white hover:border-amber-400/70'
          }`}
        >
          <ArrowUpRight className="w-4 h-4 shrink-0" />
          <span>Withdraw</span>
        </button>
      </div>

      {/* Secondary Tabs: Deposit & History */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setTab('deposit');
            setError('');
            setMessage('');
          }}
          className={`py-2 rounded-full text-xs font-bold transition ${
            tab === 'deposit' ? 'gold-btn' : 'glass-card text-white/90'
          }`}
        >
          + Deposit Money
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('transactions');
            setError('');
            setMessage('');
          }}
          className={`py-2 rounded-full text-xs font-bold transition ${
            tab === 'transactions' ? 'gold-btn' : 'glass-card text-white/90'
          }`}
        >
          Withdrawal Transactions
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/60 border border-rose-400/40 rounded-xl px-3 py-2 font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3 py-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* ---------------- TAB A: ADD BANK ACCOUNT ---------------- */}
      {tab === 'add-bank' && (
        <div className="space-y-3">
          <form onSubmit={handleSaveBank} className="glass-card rounded-2xl p-4 space-y-2.5">
            <p className="font-display text-sm font-bold text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-400" />
              <span>Add Bank Account</span>
            </p>

            <input
              type="text"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              placeholder="Account Holder Name"
              className="royal-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/65 focus:outline-none"
            />
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Bank Name (e.g., State Bank of India)"
              className="royal-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/65 focus:outline-none"
            />
            <input
              type="password"
              value={accNumber}
              onChange={(e) => setAccNumber(e.target.value)}
              placeholder="Account Number"
              className="royal-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/65 focus:outline-none"
            />
            <input
              type="text"
              value={confirmAccNumber}
              onChange={(e) => setConfirmAccNumber(e.target.value)}
              placeholder="Confirm Account Number"
              className="royal-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/65 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                placeholder="IFSC Code"
                className="royal-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-indigo-200/65 focus:outline-none uppercase"
              />
              <select
                value={accType}
                onChange={(e) => setAccType(e.target.value)}
                className="royal-input w-full rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none"
              >
                <option value="Savings" className="bg-[#12104a]">Savings</option>
                <option value="Current" className="bg-[#12104a]">Current</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gold-btn btn-shimmer w-full rounded-full py-3 font-display text-sm font-bold flex items-center justify-center gap-2 mt-1"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Bank Account</span>
            </button>
          </form>

          {bankAccounts.length > 0 && (
            <div className="glass-card rounded-2xl p-3.5 space-y-2">
              <p className="font-display text-xs font-bold text-amber-300">Saved Bank Accounts</p>
              {bankAccounts.map((b) => (
                <div
                  key={b.id}
                  className="p-2.5 rounded-xl bg-indigo-950/70 border border-indigo-400/25 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white truncate">
                      {b.bank_name} ({b.account_type})
                    </p>
                    <p className="text-[11px] text-indigo-200">
                      {b.account_number_masked} • {b.ifsc_code}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {b.is_default ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold">
                        Default
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSetDefaultBank(b.id)}
                        className="p-1.5 rounded-lg bg-white/10 text-amber-300"
                        title="Set as Default"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteBankAccount(b.id)}
                      className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300"
                      title="Remove Bank"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------------- TAB B: WITHDRAW (Default Bank shown on top + Add Bank option) ---------------- */}
      {tab === 'withdraw' && (
        <div className="space-y-3">
          {/* Default Bank Account Card (image copy 29.png requirement) */}
          <div className="glass-card-gold rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-display text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Landmark className="w-4 h-4" />
                <span>Default Bank Account</span>
              </p>
              <button
                type="button"
                onClick={() => setTab('add-bank')}
                className="text-[11px] font-bold text-amber-300 underline"
              >
                + Add Bank Account
              </button>
            </div>

            {activeBank ? (
              <div className="space-y-1.5">
                {bankAccounts.length > 1 && (
                  <select
                    value={activeBank.id}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="royal-input w-full rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id} className="bg-[#12104a]">
                        {b.bank_name} — {b.account_number_masked}
                      </option>
                    ))}
                  </select>
                )}
                <div className="p-2.5 rounded-xl bg-indigo-950/75 border border-indigo-400/25 text-xs">
                  <p className="font-bold text-white">{activeBank.account_holder}</p>
                  <p className="text-[11px] text-indigo-200">
                    {activeBank.bank_name} • {activeBank.account_number_masked}
                  </p>
                  <p className="text-[10px] text-amber-300 font-semibold">
                    IFSC: {activeBank.ifsc_code} ({activeBank.account_type})
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-indigo-950/70 border border-dashed border-amber-400/50 text-center space-y-2">
                <p className="text-xs text-indigo-100">No bank account linked yet.</p>
                <button
                  type="button"
                  onClick={() => setTab('add-bank')}
                  className="gold-btn rounded-full px-4 py-1.5 font-display text-xs font-bold"
                >
                  + Add Bank Account
                </button>
              </div>
            )}
          </div>

          {/* Withdraw Amount Form */}
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <p className="font-display text-sm font-bold text-white">Enter Withdrawal Amount</p>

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

            <button
              type="button"
              disabled={loading}
              onClick={handleWithdrawSubmit}
              className="gold-btn btn-shimmer w-full rounded-full py-3 font-display text-base font-bold flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Withdraw Now</span>
            </button>
          </div>

          {/* Withdrawal Requests & Payment Proof */}
          {withdrawals.length > 0 && (
            <div className="glass-card rounded-2xl p-3.5 space-y-2">
              <p className="font-display text-xs font-bold text-amber-300">My Withdrawal Requests</p>
              {withdrawals.map((w) => (
                <div
                  key={w.id}
                  className="p-2.5 rounded-xl bg-indigo-950/65 border border-indigo-400/20 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white">
                      {w.id} • ₹{Number(w.amount).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-indigo-200 truncate">
                      {w.bankSummary || w.upi}
                    </p>
                    {w.txnId && (
                      <p className="text-[10px] text-emerald-300 font-semibold">UTR: {w.txnId}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {w.paymentProofUrl && (
                      <button
                        type="button"
                        onClick={() => setProofPreview(w.paymentProofUrl)}
                        className="p-1.5 rounded-lg bg-white/10 text-amber-300"
                        title="View Payment Proof"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                        w.status === 'completed' || w.status === 'approved'
                          ? 'bg-emerald-500 text-slate-950'
                          : w.status === 'rejected'
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {w.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------------- TAB C: DEPOSIT MONEY ---------------- */}
      {tab === 'deposit' && (
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <p className="font-display text-sm font-bold text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-amber-400" />
            <span>Deposit Money to Wallet</span>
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

          <div className="grid grid-cols-3 gap-2">
            {['UPI', 'Razorpay', 'NetBanking'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPaymentMethod(m)}
                className={`py-2 rounded-xl text-xs font-bold border ${
                  paymentMethod === m
                    ? 'gold-btn'
                    : 'royal-input text-white border-indigo-400/30'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleDepositSubmit}
            className="gold-btn btn-shimmer w-full rounded-full py-3 font-display text-base font-bold flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Proceed to Pay ₹{amount}</span>
          </button>
        </div>
      )}

      {/* ---------------- TAB D: TRANSACTIONS ---------------- */}
      {tab === 'transactions' && (
        <div className="space-y-2.5">
          {transactions.length === 0 ? (
            <div className="glass-card rounded-2xl p-6 text-center text-xs text-indigo-200">
              No transactions recorded yet.
            </div>
          ) : (
            transactions.map((txn) => (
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
            ))
          )}
        </div>
      )}

      {/* Payment Proof Modal */}
      {proofPreview && (
        <div
          onClick={() => setProofPreview(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="glass-card-gold rounded-2xl p-3 max-w-sm w-full space-y-2.5">
            <img
              src={proofPreview}
              alt="Admin payment proof"
              className="w-full rounded-xl max-h-[65vh] object-contain"
            />
            <button
              type="button"
              onClick={() => setProofPreview(null)}
              className="gold-btn w-full rounded-full py-2.5 font-display text-sm font-bold"
            >
              Close Proof
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function MyMatchesScreen({
  matches,
  currentUserEmail,
  onBack,
  onStartChallenge,
  onOpenMatch,
  onAcceptIndividual,
  onRejectIndividual,
}) {
  const [category, setCategory] = useState('all');

  const getStatusLabel = (status) => {
    switch (status) {
      case 'waiting_opponent':
        return { text: 'Waiting for Opponent', cls: 'bg-amber-400 text-slate-950' };
      case 'pending_payment':
        return { text: 'Waiting for Payment', cls: 'bg-amber-400 text-slate-950' };
      case 'opponent_accepted':
      case 'ready_to_play':
      case 'confirmed':
        return { text: 'Ready to Play', cls: 'bg-sky-400 text-slate-950' };
      case 'in_progress':
        return { text: 'In Progress', cls: 'bg-violet-500 text-white' };
      case 'under_review':
        return { text: 'Under Review', cls: 'bg-amber-400 text-slate-950' };
      case 'verified':
        return { text: 'Completed', cls: 'bg-emerald-500 text-slate-950' };
      case 'cancelled':
        return { text: 'Cancelled', cls: 'bg-slate-500 text-white' };
      case 'rejected':
        return { text: 'Rejected', cls: 'bg-rose-500 text-white' };
      default:
        return { text: status || 'Pending', cls: 'bg-amber-400 text-slate-950' };
    }
  };

  const filteredMatches = matches.filter((m) => {
    const isIndividual = m.challengeType === 'individual';
    const isCreator = m.creatorEmail?.toLowerCase() === currentUserEmail?.toLowerCase();
    const isTarget = m.targetOpponentEmail?.toLowerCase() === currentUserEmail?.toLowerCase();
    if (category === 'public') return !isIndividual;
    if (category === 'individual') return isIndividual;
    if (category === 'sent') return isIndividual && isCreator;
    if (category === 'received') return isIndividual && isTarget;
    return true;
  });

  return (
    <div className="flex-1 flex flex-col px-4 pb-4 space-y-3 animate-screen-enter">
      <ScreenHeader title="My" accentWord="Matches" onBack={onBack} />

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
          { id: 'all', label: 'All' },
          { id: 'public', label: 'Public' },
          { id: 'individual', label: 'Individual' },
          { id: 'sent', label: 'Sent' },
          { id: 'received', label: 'Received' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCategory(t.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
              category === t.id ? 'gold-btn' : 'glass-card text-white/90'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filteredMatches.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-center text-xs text-indigo-200">
          No matches found in this category yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredMatches.map((m) => {
            const badge = getStatusLabel(m.status);
            const isIndividual = m.challengeType === 'individual';
            const isCreator =
              m.creatorEmail?.toLowerCase() === currentUserEmail?.toLowerCase();
            const isReceivedPending =
              isIndividual &&
              !isCreator &&
              m.status === 'waiting_opponent' &&
              m.targetOpponentEmail?.toLowerCase() === currentUserEmail?.toLowerCase();
            const opponentLabel = m.opponent || m.targetOpponentName || 'Waiting for Opponent';

            return (
              <div
                key={m.id}
                className="glass-card rounded-2xl p-3.5 space-y-2.5 hover:border-amber-400/65 transition"
              >
                <button
                  type="button"
                  onClick={() => onOpenMatch && onOpenMatch(m)}
                  className="w-full flex items-center justify-between text-left gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
                      <Trophy className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-display text-sm font-bold text-white truncate">
                          {m.id}
                        </p>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-900/90 border border-indigo-400/40 text-[9px] font-bold text-amber-300 uppercase">
                          {isIndividual ? 'Individual' : 'Public'}
                        </span>
                      </div>
                      <p className="text-[11px] text-indigo-100 truncate">
                        {m.creator} vs {opponentLabel}
                      </p>
                      <p className="text-[10px] text-indigo-200/80 truncate">
                        {m.mode} • {m.date}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${badge.cls}`}>
                      {badge.text}
                    </span>
                    <p className="font-display text-xs font-bold text-amber-400 mt-1">
                      ₹{m.stake} • Pool ₹{m.total}
                    </p>
                  </div>
                </button>

                {isReceivedPending && onAcceptIndividual && onRejectIndividual && (
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-indigo-400/20">
                    <button
                      type="button"
                      onClick={() => onAcceptIndividual(m)}
                      className="py-1.5 rounded-full bg-emerald-500 text-slate-950 font-display text-xs font-extrabold"
                    >
                      Accept &amp; Pay ₹{m.stake}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectIndividual(m)}
                      className="py-1.5 rounded-full bg-rose-600 text-white font-display text-xs font-bold"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onStartChallenge}
        className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-base font-bold mt-2"
      >
        + Create New Challenge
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
          name={user.name || 'Player'}
          initials={(user.name || 'PL').slice(0, 2).toUpperCase()}
          size="lg"
        />
        <h3 className="font-display text-xl font-bold text-white mt-2">
          {user.fullName || user.name}
        </h3>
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
              ₹{Number(user.walletBalance || 0).toFixed(0)}
            </p>
            <p className="text-[11px] text-indigo-200">Balance</p>
          </div>
        </div>
      </div>

      {/* Customer Service WhatsApp Card */}
      <div className="glass-card rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Headphones className="w-5 h-5 text-emerald-400" />
          <h4 className="font-display text-sm font-bold text-white">
            Customer Service (WhatsApp Support)
          </h4>
        </div>
        <div className="space-y-2">
          {['9347503811', '9100523184'].map((num, idx) => (
            <div
              key={num}
              className="p-2.5 rounded-xl bg-indigo-950/70 border border-indigo-400/25 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="text-[10px] text-indigo-200">Support Desk {idx + 1}</p>
                <p className="font-display text-sm font-bold text-white">+91 {num}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={`https://wa.me/91${num}?text=${encodeURIComponent(
                    `Hi Ludo Game Changers Support, I need help. (ID: ${user.playerId || user.email})`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`tel:+91${num}`}
                  aria-label={`Call ${num}`}
                  className="p-1.5 rounded-full bg-white/10 text-white"
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {user.role === 'admin' && (
        <button
          type="button"
          onClick={onOpenAdmin}
          className="gold-btn btn-shimmer w-full rounded-full py-3 font-display text-sm font-bold flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4.5 h-4.5" />
          <span>Open Admin Panel</span>
        </button>
      )}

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
