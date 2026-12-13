import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Star,
  Gavel,
  CreditCard,
  BarChart3,
  TrendingUp,
  Bell,
  Settings,
  Menu,
  Search,
  Check,
  X,
  Copy,
  ArrowLeft,
  Wallet,
  Coins,
  Gamepad2,
  Trophy,
  Clock,
  MoreHorizontal,
  LogOut,
  CheckCircle2,
  SlidersHorizontal,
  Hourglass,
  Landmark,
  Paperclip,
  Upload,
  ChevronDown,
  ChevronRight,
  Maximize2,
  Calendar,
  Link2,
  Filter,
} from 'lucide-react';
import {
  CommissionBarChart,
  GameStatsDonut,
  MiniLudoBoardIcon,
  RevenueAreaChart,
} from '../components/AdminCharts';
import { CrownSvg, Dice3D, LudoPawn, PlayerAvatar } from '../components/LudoDecor';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'decisions', label: 'Challenges & Decisions', icon: Gavel },
  { id: 'withdrawals', label: 'Payments', icon: CreditCard },
  { id: 'revenue', label: 'Revenue & Commission', icon: BarChart3 },
  { id: 'players', label: 'Players', icon: Users },
  { id: 'reports', label: 'Reports', icon: TrendingUp },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Profile Settings', icon: Settings },
];

export function AdminPanelScreen({
  players,
  matches,
  transactions,
  withdrawals,
  onBackToApp,
  onApproveMatch,
  onRejectMatch,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onMarkWithdrawalPaid,
  onAdjustPlayerWallet,
}) {
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [timeframe, setTimeframe] = useState('This Month');

  // Decisions / Challenges state (image copy 23.png)
  const [decisionFilter, setDecisionFilter] = useState('pending');
  const [expandedMatchId, setExpandedMatchId] = useState(matches[0]?.id || '#LGC58321');
  const [winnerChoice, setWinnerChoice] = useState({});

  // Payments / Withdrawals state (image copy 22.png)
  const [selectedWdrId, setSelectedWdrId] = useState(withdrawals[0]?.id || '#WD98231');
  const [txnInput, setTxnInput] = useState('');
  const [wdrTimeFilter, setWdrTimeFilter] = useState('Today');

  // Misc states
  const [zoomImage, setZoomImage] = useState(null);
  const [toast, setToast] = useState('');
  const [commissionPct, setCommissionPct] = useState(20);
  const [autoDecisionEnabled, setAutoDecisionEnabled] = useState(true);
  const [adminName, setAdminName] = useState('Muzammil (Super Admin)');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  // Live metrics
  const pendingDecisions = matches.filter((m) => m.status === 'under_review');
  const approvedDecisions = matches.filter((m) => m.status === 'verified');
  const rejectedDecisions = matches.filter((m) => m.status === 'rejected');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');

  const totalRevenueVal = 126760 + approvedDecisions.length * 0;
  const commissionVal = Math.round((totalRevenueVal * commissionPct) / 100);
  const payoutPlayersVal = totalRevenueVal - commissionVal;
  const totalChallengesCount = 3847 + matches.length;
  const completedCount = 2919 + approvedDecisions.length;
  const pendingDecisionCount = 127 + pendingDecisions.length;
  const withdrawalCount = 45 + pendingWithdrawals.length;

  const filteredDecisions = useMemo(() => {
    return matches.filter((m) => {
      const q = globalSearch.toLowerCase();
      const matchesQ =
        !q ||
        m.id.toLowerCase().includes(q) ||
        (m.roomCode || '').toLowerCase().includes(q) ||
        (m.creator || '').toLowerCase().includes(q) ||
        m.opponent.toLowerCase().includes(q);
      if (!matchesQ) return false;
      if (decisionFilter === 'pending') return m.status === 'under_review' || m.status === 'pending_payment' || m.status === 'confirmed';
      if (decisionFilter === 'approved') return m.status === 'verified';
      if (decisionFilter === 'rejected') return m.status === 'rejected';
      return true;
    });
  }, [matches, globalSearch, decisionFilter]);

  const activeWithdrawal = useMemo(
    () => withdrawals.find((w) => w.id === selectedWdrId) || withdrawals[0],
    [withdrawals, selectedWdrId]
  );

  const handleCopy = (txt) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    showToast(`Copied ${txt}`);
  };

  const handleSectionSelect = (id) => {
    setSection(id);
    setMobileDrawerOpen(false);
  };

  const handleConfirmPayment = () => {
    if (!activeWithdrawal) return;
    onApproveWithdrawal(activeWithdrawal.id, txnInput.trim());
    showToast(`Payment confirmed for ${activeWithdrawal.id}`);
    setTxnInput('');
  };

  const handleMarkPaid = () => {
    if (!activeWithdrawal) return;
    onMarkWithdrawalPaid(activeWithdrawal.id, txnInput.trim());
    showToast(`${activeWithdrawal.id} marked as Paid`);
    setTxnInput('');
  };

  return (
    <div className="min-h-dvh w-full flex flex-col md:flex-row bg-[#f4f6fb] text-slate-900 relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white border border-amber-400/70 px-4 py-2.5 rounded-xl shadow-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* ==================== DESKTOP SIDEBAR ==================== */}
      <aside
        className={`hidden md:flex flex-col shrink-0 transition-all duration-200 bg-gradient-to-b from-[#130d45] via-[#0e0936] to-[#080624] text-white border-r border-indigo-900/60 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        <div className="p-4 flex flex-col items-center text-center border-b border-white/10">
          <div className="flex items-end justify-center gap-0.5 mb-1.5">
            <LudoPawn color="red" />
            <LudoPawn color="yellow" />
            <Dice3D className="w-7 h-7 -rotate-6" />
            <LudoPawn color="green" />
            <LudoPawn color="blue" />
          </div>
          {sidebarOpen && (
            <>
              <h1 className="font-display text-lg font-extrabold leading-tight tracking-wide">
                Ludo<br />Game Changers
              </h1>
              <span className="text-[11px] text-indigo-200/80 font-medium mt-0.5">
                Admin Panel
              </span>
            </>
          )}
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSectionSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white shadow-[0_6px_18px_rgba(124,58,237,0.45)]'
                    : 'text-indigo-200/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={onBackToApp}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xs font-extrabold transition"
          >
            <LogOut className="w-4 h-4" />
            {sidebarOpen && <span>Back to Player App</span>}
          </button>
        </div>
      </aside>

      {/* ==================== MOBILE SLIDE-OUT DRAWER ==================== */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <div className="relative z-10 w-68 max-w-[82vw] h-full bg-gradient-to-b from-[#150e4d] to-[#080624] text-white flex flex-col shadow-2xl border-r border-indigo-400/30">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <Dice3D className="w-7 h-7" />
                <div>
                  <p className="font-display text-sm font-bold leading-tight">Ludo Game Changers</p>
                  <p className="text-[10px] text-amber-300">Admin Panel</p>
                </div>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 p-2.5 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSectionSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      active
                        ? 'bg-gradient-to-r from-violet-600 to-purple-500 text-white'
                        : 'text-indigo-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3 border-t border-white/10">
              <button
                onClick={onBackToApp}
                className="w-full py-2.5 rounded-xl bg-amber-400 text-slate-950 font-display text-xs font-extrabold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Back to Player App</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <div className="flex-1 flex flex-col min-w-0 md:bg-[#f4f6fb] royal-bg md:bg-none text-white md:text-slate-900">
        {/* MOBILE TOP BAR */}
        <header className="md:hidden px-4 pt-3 pb-2 flex items-center justify-between">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open menu"
            className="w-10 h-10 rounded-full bg-indigo-900/70 border border-indigo-400/45 flex items-center justify-center text-white"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <Dice3D className="w-6 h-6 -rotate-12" />
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <span className="font-display text-sm font-extrabold text-white">
                  Ludo Game Changers
                </span>
                <CrownSvg className="w-4 h-3.5" />
              </div>
              <span className="inline-block px-3 py-0.5 rounded-full border border-purple-400/60 bg-purple-900/50 text-[10px] font-bold text-indigo-100">
                Admin Panel
              </span>
            </div>
          </div>

          <button
            onClick={() => handleSectionSelect('notifications')}
            aria-label="Notifications"
            className="w-10 h-10 rounded-full bg-indigo-900/70 border border-indigo-400/45 flex items-center justify-center text-white relative"
          >
            <Bell className="w-5 h-5" />
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-white absolute top-2 right-2" />
          </button>
        </header>

        {/* DESKTOP TOP BAR */}
        <header className="hidden md:flex items-center justify-between px-6 py-3.5 bg-white border-b border-slate-200/80 sticky top-0 z-20">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label="Toggle sidebar"
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-700 transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search by Game ID, Player, Request ID..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => handleSectionSelect('notifications')}
              className="relative p-2 rounded-full hover:bg-slate-100 text-slate-700"
            >
              <Bell className="w-5 h-5" />
              <span className="w-2 h-2 rounded-full bg-red-500 absolute top-2 right-2" />
            </button>

            <button
              onClick={() => handleSectionSelect('settings')}
              className="flex items-center gap-2.5 pl-2 border-l border-slate-200 text-left"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-display font-bold text-sm">
                AD
              </div>
              <div className="leading-tight">
                <p className="text-sm font-bold text-slate-900">Admin</p>
                <p className="text-[11px] text-slate-500">Super Admin</p>
              </div>
            </button>
          </div>
        </header>

        {/* ==================== SCROLLABLE CONTENT ==================== */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-8 space-y-5 overflow-y-auto">
          {/* ---------------- SECTION: DASHBOARD (image copy 20.png: 2-2-2 wide KPIs!) ---------------- */}
          {section === 'dashboard' && (
            <>
              <div className="hidden md:flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-slate-900">Dashboard</h2>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-xs focus:outline-none"
                >
                  <option>This Month</option>
                  <option>This Week</option>
                  <option>Today</option>
                </select>
              </div>

              {/* 6 Gradient KPI Cards: 2 per row (2, 2, 2) on Mobile so text is 100% clearly visible! */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                  onClick={() => handleSectionSelect('revenue')}
                  className="text-left rounded-2xl p-3.5 bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 text-white shadow-lg border border-purple-300/30 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Wallet className="w-7 h-7 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold leading-tight">
                        ₹{totalRevenueVal.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-white/90 font-medium">Total Revenue</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleSectionSelect('revenue')}
                  className="text-left rounded-2xl p-3.5 bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg border border-emerald-300/30 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Coins className="w-7 h-7 text-emerald-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold leading-tight">
                        ₹{commissionVal.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-white/90 font-medium">
                        Commission ({commissionPct}%)
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleSectionSelect('decisions')}
                  className="text-left rounded-2xl p-3.5 bg-gradient-to-br from-blue-600 to-indigo-800 text-white shadow-lg border border-blue-300/30 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Gamepad2 className="w-7 h-7 text-sky-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold leading-tight">
                        {totalChallengesCount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-white/90 font-medium">Total Challenges</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setDecisionFilter('approved');
                    handleSectionSelect('decisions');
                  }}
                  className="text-left rounded-2xl p-3.5 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg border border-amber-200/40 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Trophy className="w-7 h-7 text-yellow-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold leading-tight">
                        {completedCount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-white/90 font-medium">Completed</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setDecisionFilter('pending');
                    handleSectionSelect('decisions');
                  }}
                  className="text-left rounded-2xl p-3.5 bg-gradient-to-br from-pink-500 to-rose-700 text-white shadow-lg border border-pink-300/35 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-7 h-7 text-pink-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold leading-tight">
                        {pendingDecisionCount}
                      </p>
                      <p className="text-[11px] text-white/90 font-medium">Decision Pending</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleSectionSelect('withdrawals')}
                  className="text-left rounded-2xl p-3.5 bg-gradient-to-br from-cyan-500 to-blue-700 text-white shadow-lg border border-cyan-300/35 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-7 h-7 text-cyan-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold leading-tight">
                        {withdrawalCount}
                      </p>
                      <p className="text-[11px] text-white/90 font-medium">Withdrawal Requests</p>
                    </div>
                  </div>
                </button>
              </div>

              {/* Mobile Revenue Trend Card */}
              <div className="md:hidden glass-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white">Revenue Trend</h3>
                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="bg-indigo-950/80 border border-indigo-400/40 rounded-full px-3 py-1 text-xs text-white focus:outline-none"
                  >
                    <option>This Month</option>
                    <option>This Week</option>
                  </select>
                </div>
                <RevenueAreaChart dark />
              </div>

              {/* Mobile Quick Actions Grid (NO Games, NO Share Codes!) */}
              <div className="md:hidden space-y-2.5">
                <h3 className="font-display text-base font-bold text-white">Quick Actions</h3>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'decisions', label: 'Challenges', icon: Star, color: 'text-pink-300' },
                    { id: 'decisions', label: 'Decisions', icon: Gavel, color: 'text-amber-300' },
                    { id: 'withdrawals', label: 'Payments', icon: CreditCard, color: 'text-amber-400' },
                    { id: 'revenue', label: 'Revenue', icon: BarChart3, color: 'text-emerald-300' },
                    { id: 'players', label: 'Players', icon: Users, color: 'text-indigo-200' },
                    { id: 'reports', label: 'Reports', icon: TrendingUp, color: 'text-sky-300' },
                    { id: 'notifications', label: 'Alerts', icon: Bell, color: 'text-rose-300' },
                    { id: 'settings', label: 'Profile', icon: Settings, color: 'text-slate-200' },
                  ].map((qa, idx) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSectionSelect(qa.id)}
                        className="glass-card rounded-2xl py-3 px-1.5 flex flex-col items-center justify-center gap-1.5 active:scale-95 transition"
                      >
                        <Icon className={`w-6 h-6 ${qa.color}`} />
                        <span className="text-[10px] font-semibold text-white text-center leading-tight">
                          {qa.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DESKTOP CHARTS ROW */}
              <div className="hidden md:grid grid-cols-12 gap-4">
                <div className="col-span-5 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-2">
                    Revenue Overview
                  </h3>
                  <RevenueAreaChart />
                </div>

                <div className="col-span-4 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-2">
                    Game Statistics
                  </h3>
                  <GameStatsDonut total={totalChallengesCount} />
                </div>

                <div className="col-span-3 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900 mb-2">
                    Commission &amp; Payouts
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Total Deposits</span>
                      <span className="font-bold text-slate-900">₹1,00,000</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">
                        Commission ({commissionPct}%)
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{commissionVal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-medium">Total Payouts to Players</span>
                      <span className="font-bold text-slate-900">
                        ₹{payoutPlayersVal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="font-bold text-emerald-900">Platform Profit</span>
                      <span className="font-display font-extrabold text-emerald-700 text-sm">
                        ₹{commissionVal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* DESKTOP BOTTOM ROW: Recent Challenges (No Share column!) + Pending Game Decisions */}
              <div className="hidden md:grid grid-cols-12 gap-4">
                <div className="col-span-7 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Recent Challenges
                    </h3>
                    <button
                      onClick={() => handleSectionSelect('decisions')}
                      className="text-xs font-bold text-violet-600 hover:text-violet-700"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-100">
                          <th className="py-2 pr-2">#</th>
                          <th className="py-2 pr-2">Game ID</th>
                          <th className="py-2 pr-2">Type</th>
                          <th className="py-2 pr-2">Entry</th>
                          <th className="py-2 pr-2">Players</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {matches.slice(0, 5).map((m, idx) => (
                          <tr key={m.id} className="hover:bg-slate-50/80">
                            <td className="py-2.5 pr-2 font-semibold text-slate-500">{idx + 1}</td>
                            <td className="py-2.5 pr-2">
                              <button
                                onClick={() => {
                                  setExpandedMatchId(m.id);
                                  handleSectionSelect('decisions');
                                }}
                                className="flex items-center gap-2 font-bold text-slate-900 hover:text-violet-600"
                              >
                                <MiniLudoBoardIcon className="w-7 h-7" />
                                <span>{m.id}</span>
                              </button>
                            </td>
                            <td className="py-2.5 pr-2 text-slate-600">{m.mode}</td>
                            <td className="py-2.5 pr-2 font-bold text-slate-900">₹{m.stake}</td>
                            <td className="py-2.5 pr-2 text-slate-600">{m.playersCount || 2}</td>
                            <td className="py-2.5">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  m.status === 'verified'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : m.status === 'under_review'
                                    ? 'bg-amber-100 text-amber-700'
                                    : m.status === 'rejected'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-violet-100 text-violet-700'
                                }`}
                              >
                                {m.status === 'verified'
                                  ? 'Approved'
                                  : m.status === 'under_review'
                                  ? 'Pending'
                                  : m.status === 'rejected'
                                  ? 'Rejected'
                                  : 'In Progress'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="col-span-5 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Pending Game Decisions ({pendingDecisionCount})
                    </h3>
                    <button
                      onClick={() => handleSectionSelect('decisions')}
                      className="text-xs font-bold text-violet-600 hover:text-violet-700"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="space-y-3">
                    {matches.slice(0, 3).map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-slate-100 hover:border-violet-200 transition"
                      >
                        <button
                          onClick={() => {
                            setExpandedMatchId(m.id);
                            handleSectionSelect('decisions');
                          }}
                          className="flex items-center gap-2.5 text-left min-w-0"
                        >
                          <div className="relative w-14 h-11 rounded-lg overflow-hidden bg-indigo-950 shrink-0 border border-slate-200">
                            <img
                              src={m.screenshotUrl || '/assets/logo.png'}
                              alt={m.id}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              Game ID: {m.id}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {m.mode} • ₹{m.stake}
                            </p>
                            <p className="text-[10px] text-slate-400">{m.date}</p>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              onApproveMatch(m.id);
                              showToast(`Approved ${m.id}`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1"
                          >
                            <Check className="w-3 h-3 stroke-[3]" /> Approve
                          </button>
                          <button
                            onClick={() => {
                              onRejectMatch(m.id);
                              showToast(`Rejected ${m.id}`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-bold flex items-center gap-1"
                          >
                            <X className="w-3 h-3 stroke-[3]" /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ---------------- SECTION: CHALLENGES / GAME DECISIONS (image copy 23.png) ---------------- */}
          {section === 'decisions' && (
            <div className="space-y-3.5 max-w-2xl mx-auto md:mx-0">
              <div className="px-1">
                <div className="flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-amber-400" />
                  <h2 className="font-display text-xl font-extrabold md:text-slate-900 text-white">
                    Game Decisions
                  </h2>
                </div>
                <p className="text-xs md:text-slate-500 text-indigo-200/85 mt-0.5">
                  View challenge details, submitted screenshots, select winner and approve.
                </p>
              </div>

              {/* 4 Filter Tabs */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'pending', label: `Pending (${pendingDecisionCount})`, icon: Clock },
                  { id: 'approved', label: `Approved (${completedCount})`, icon: CheckCircle2 },
                  { id: 'rejected', label: `Rejected (${46 + rejectedDecisions.length})`, icon: X },
                  { id: 'all', label: 'All Decisions', icon: Filter },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = decisionFilter === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setDecisionFilter(t.id)}
                      className={`py-2 px-1.5 rounded-xl text-[10px] font-bold flex flex-col items-center justify-center gap-1 border transition ${
                        active
                          ? 'bg-gradient-to-b from-violet-500 to-purple-700 text-white border-purple-300/70 shadow-md'
                          : 'bg-indigo-950/60 md:bg-white text-indigo-200 md:text-slate-600 border-indigo-400/30 md:border-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate w-full text-center">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search Bar */}
              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-indigo-950/70 md:bg-white border border-indigo-400/35 md:border-slate-200">
                  <Search className="w-4 h-4 text-indigo-300 md:text-slate-400" />
                  <input
                    type="text"
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Search by Game ID / Room Code / User..."
                    className="bg-transparent w-full text-xs text-white md:text-slate-800 placeholder:text-indigo-200/60 md:placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setDecisionFilter('all')}
                  className="p-2.5 rounded-xl bg-indigo-950/70 md:bg-white border border-indigo-400/35 md:border-slate-200 text-indigo-200 md:text-slate-600"
                >
                  <Filter className="w-4 h-4" />
                </button>
              </div>

              {/* Decision Cards */}
              <div className="space-y-3">
                {filteredDecisions.map((m) => {
                  const isExpanded = expandedMatchId === m.id;
                  const creatorName = m.creator || 'Rohit P.';
                  const creatorId = m.creatorId || 'U10234';
                  const oppId = m.opponentId || 'U10456';
                  const selectedWinner = winnerChoice[m.id] || creatorName;

                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl p-4 bg-gradient-to-b from-[#1a145c]/95 to-[#120d42]/95 md:bg-none md:bg-white border border-indigo-400/40 md:border-slate-200 text-white md:text-slate-900 shadow-lg space-y-3"
                    >
                      {/* Top Header */}
                      <button
                        type="button"
                        onClick={() => setExpandedMatchId(isExpanded ? '' : m.id)}
                        className="w-full flex items-center justify-between text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Gamepad2 className="w-4.5 h-4.5 text-sky-300 md:text-violet-600" />
                          <span className="font-display text-sm font-bold">
                            Game ID: {m.id}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 ${
                              m.status === 'verified'
                                ? 'bg-emerald-500 text-white'
                                : m.status === 'rejected'
                                ? 'bg-rose-500 text-white'
                                : 'bg-amber-500/25 text-amber-300 md:bg-amber-100 md:text-amber-700 border border-amber-400/50'
                            }`}
                          >
                            {m.status === 'verified'
                              ? '✓ Approved'
                              : m.status === 'rejected'
                              ? '✕ Rejected'
                              : '◷ Pending'}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {/* Meta Row */}
                      <div className="flex items-center justify-between text-[11px] text-indigo-200 md:text-slate-500 border-t border-white/10 md:border-slate-100 pt-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {m.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-400" /> ₹{m.stake} (Each)
                        </span>
                        <span className="flex items-center gap-1 font-bold text-amber-300 md:text-emerald-600">
                          <Trophy className="w-3.5 h-3.5" /> ₹{m.total} Total
                        </span>
                      </div>

                      {isExpanded && (
                        <>
                          {/* VS Players */}
                          <div className="flex items-center justify-between px-2 py-1">
                            <div className="flex items-center gap-2">
                              <PlayerAvatar name={creatorName} initials={creatorName.slice(0, 2)} size="sm" />
                              <div>
                                <p className="font-display text-xs font-bold">{creatorName}</p>
                                <p className="text-[10px] text-indigo-200 md:text-slate-400">
                                  ID: {creatorId}
                                </p>
                              </div>
                            </div>

                            <span className="w-7 h-7 rounded-full bg-violet-600 text-white font-display text-[11px] font-extrabold flex items-center justify-center">
                              VS
                            </span>

                            <div className="flex items-center gap-2">
                              <PlayerAvatar
                                name={m.opponent}
                                initials={m.opponent.slice(0, 2)}
                                gender="female"
                                size="sm"
                              />
                              <div>
                                <p className="font-display text-xs font-bold">{m.opponent}</p>
                                <p className="text-[10px] text-indigo-200 md:text-slate-400">
                                  ID: {oppId}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Room Code & Game Type */}
                          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-indigo-950/65 md:bg-slate-50 border border-indigo-400/25 md:border-slate-200 text-xs">
                            <div className="flex items-center gap-2">
                              <Link2 className="w-4 h-4 text-sky-300 md:text-violet-600 shrink-0" />
                              <div>
                                <p className="text-[10px] text-indigo-200 md:text-slate-400">
                                  Room ID
                                </p>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="px-2 py-0.5 rounded bg-violet-600 text-white font-bold text-[11px]">
                                    {m.roomCode || '987654'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(m.roomCode || '987654')}
                                    className="p-1 rounded bg-white/10 md:bg-slate-200"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 border-l border-white/10 md:border-slate-200 pl-2.5">
                              <Dice3D className="w-5 h-5 shrink-0" />
                              <div>
                                <p className="text-[10px] text-indigo-200 md:text-slate-400">
                                  Game Type
                                </p>
                                <p className="font-bold text-xs">{m.mode}</p>
                              </div>
                            </div>
                          </div>

                          {/* Submitted Screenshots */}
                          <div className="space-y-1.5">
                            <p className="text-xs font-bold flex items-center gap-1.5">
                              <span>Submitted Screenshots</span>
                            </p>
                            <div className="grid grid-cols-2 gap-2.5">
                              {[0, 1].map((idx) => {
                                const imgSrc = m.screenshotUrl || '/assets/logo.png';
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setZoomImage(imgSrc)}
                                    className="relative h-24 rounded-xl overflow-hidden border border-indigo-400/40 md:border-slate-200 group"
                                  >
                                    <img
                                      src={imgSrc}
                                      alt="Submitted screenshot"
                                      className="w-full h-full object-cover group-hover:scale-105 transition"
                                    />
                                    {idx === 0 && (
                                      <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-emerald-500 text-white text-[10px] font-bold">
                                        Winner
                                      </span>
                                    )}
                                    <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded bg-black/70 text-white flex items-center justify-center">
                                      <Maximize2 className="w-3.5 h-3.5" />
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Select Winner Radio */}
                          <div className="space-y-2">
                            <p className="text-xs font-bold flex items-center gap-1.5">
                              <CrownSvg className="w-4 h-3.5" /> Select Winner
                            </p>
                            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-indigo-950/65 md:bg-slate-50 border border-indigo-400/25 md:border-slate-200 text-xs">
                              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                                <input
                                  type="radio"
                                  name={`winner-${m.id}`}
                                  checked={selectedWinner === creatorName}
                                  onChange={() =>
                                    setWinnerChoice((prev) => ({ ...prev, [m.id]: creatorName }))
                                  }
                                  className="accent-violet-500"
                                />
                                <span className="truncate">
                                  {creatorName} ({creatorId})
                                </span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                                <input
                                  type="radio"
                                  name={`winner-${m.id}`}
                                  checked={selectedWinner === m.opponent}
                                  onChange={() =>
                                    setWinnerChoice((prev) => ({ ...prev, [m.id]: m.opponent }))
                                  }
                                  className="accent-violet-500"
                                />
                                <span className="truncate">
                                  {m.opponent} ({oppId})
                                </span>
                              </label>
                            </div>
                          </div>

                          {/* Approve & Reject Buttons */}
                          <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                onApproveMatch(m.id);
                                showToast(`Approved ${selectedWinner} for ${m.id}`);
                              }}
                              className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Approve Decision</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onRejectMatch(m.id);
                                showToast(`Rejected ${m.id}`);
                              }}
                              className="py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition"
                            >
                              <X className="w-4 h-4" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------------- SECTION: PAYMENTS / WITHDRAWAL REQUESTS (image copy 22.png) ---------------- */}
          {section === 'withdrawals' && activeWithdrawal && (
            <div className="space-y-4 max-w-2xl mx-auto md:mx-0">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Wallet className="w-6 h-6 text-amber-400" />
                <h2 className="font-display text-xl font-extrabold text-white md:text-slate-900">
                  Withdrawal Requests
                </h2>
              </div>

              {/* Top 3 Gradient KPI Cards */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl p-3 bg-gradient-to-br from-amber-500 via-orange-500 to-purple-700 text-white shadow-lg">
                  <div className="flex items-center gap-2">
                    <Hourglass className="w-6 h-6 shrink-0" />
                    <div>
                      <p className="font-display text-lg font-extrabold leading-none">
                        {28 + pendingWithdrawals.length}
                      </p>
                      <p className="text-[10px] text-white/90 mt-0.5 leading-tight">
                        Pending Requests
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl p-3 bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <div>
                      <p className="font-display text-lg font-extrabold leading-none">
                        {77 + withdrawals.filter((w) => w.status === 'approved' || w.status === 'paid').length}
                      </p>
                      <p className="text-[10px] text-white/90 mt-0.5 leading-tight">
                        Approved Today
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl p-3 bg-gradient-to-br from-cyan-500 to-blue-700 text-white shadow-lg">
                  <div className="flex items-center gap-2">
                    <Coins className="w-6 h-6 shrink-0" />
                    <div>
                      <p className="font-display text-base font-extrabold leading-none">
                        ₹1,26,500
                      </p>
                      <p className="text-[10px] text-white/90 mt-0.5 leading-tight">
                        Total Withdrawals
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Request Details Card */}
              <div className="rounded-2xl p-4 bg-gradient-to-b from-[#1a145c]/95 to-[#120d42]/95 md:bg-none md:bg-white border border-indigo-400/40 md:border-slate-200 text-white md:text-slate-900 shadow-lg space-y-3">
                <h3 className="font-display text-base font-bold">Request Details</h3>

                {/* Top Summary */}
                <div className="p-3 rounded-xl bg-indigo-950/70 md:bg-slate-50 border border-indigo-400/25 md:border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <PlayerAvatar name={activeWithdrawal.user} initials={activeWithdrawal.user.slice(0, 2)} size="sm" />
                    <div>
                      <p className="text-[10px] text-indigo-200 md:text-slate-400">User Name</p>
                      <p className="font-display text-sm font-bold">{activeWithdrawal.user}</p>
                      <p className="text-[10px] text-indigo-200 md:text-slate-500">
                        Request ID <span className="font-bold text-white md:text-slate-900">{activeWithdrawal.id}</span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] text-indigo-200 md:text-slate-400">Amount</p>
                    <p className="font-display text-base font-extrabold text-amber-300 md:text-slate-900">
                      ₹{activeWithdrawal.amount.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-indigo-200 md:text-slate-500">
                      Method: <span className="font-bold">{activeWithdrawal.method || 'UPI'}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-indigo-200 md:text-slate-400">Requested Date</p>
                    <p className="font-semibold">{activeWithdrawal.date}</p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                        activeWithdrawal.status === 'approved'
                          ? 'bg-emerald-500 text-white'
                          : activeWithdrawal.status === 'paid'
                          ? 'bg-sky-500 text-white'
                          : activeWithdrawal.status === 'rejected'
                          ? 'bg-rose-500 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {activeWithdrawal.status}
                    </span>
                  </div>
                </div>

                {/* View Bank Details */}
                <div className="p-3.5 rounded-xl bg-indigo-950/70 md:bg-slate-50 border border-indigo-400/25 md:border-slate-200 flex items-center justify-between gap-3">
                  <div className="space-y-1 text-xs flex-1">
                    <p className="font-display text-sm font-bold flex items-center gap-1.5 mb-1.5">
                      <Landmark className="w-4 h-4 text-sky-300 md:text-violet-600" />
                      <span>View Bank Details</span>
                    </p>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                      <span className="text-indigo-200 md:text-slate-500">Account Holder</span>
                      <span className="font-semibold">: {activeWithdrawal.user}</span>
                      <span className="text-indigo-200 md:text-slate-500">Bank Name</span>
                      <span className="font-semibold">: {activeWithdrawal.bankName || 'State Bank of India'}</span>
                      <span className="text-indigo-200 md:text-slate-500">Account Number</span>
                      <span className="font-semibold">: {activeWithdrawal.accountNo || '4213 78XX XXXX 9087'}</span>
                      <span className="text-indigo-200 md:text-slate-500">IFSC</span>
                      <span className="font-semibold">: {activeWithdrawal.ifsc || 'SBIN0007421'}</span>
                      <span className="text-indigo-200 md:text-slate-500">UPI ID</span>
                      <span className="font-semibold">: {activeWithdrawal.upi}</span>
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/30 to-indigo-700/40 border border-indigo-400/30 flex items-center justify-center shrink-0">
                    <Landmark className="w-9 h-9 text-indigo-200 md:text-violet-600" />
                  </div>
                </div>

                {/* Payment Confirmation */}
                <div className="p-3.5 rounded-xl bg-indigo-950/70 md:bg-slate-50 border border-indigo-400/25 md:border-slate-200 space-y-2.5">
                  <p className="font-display text-sm font-bold flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-sky-300 md:text-violet-600" />
                    <span>Payment Confirmation</span>
                  </p>

                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-900/60 md:bg-white border border-indigo-400/35 md:border-slate-200">
                    <Paperclip className="w-4 h-4 text-indigo-300 md:text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={txnInput}
                      onChange={(e) => setTxnInput(e.target.value)}
                      placeholder="Upload Transaction ID"
                      className="bg-transparent w-full text-xs text-white md:text-slate-800 placeholder:text-indigo-200/60 md:placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setTxnInput(`UTR${Math.floor(4364000000 + Math.random() * 999999)}`)}
                      className="p-1.5 rounded-lg bg-violet-600 text-white"
                      title="Auto-fill UTR"
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleConfirmPayment}
                      className="py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-purple-500 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Payment</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleMarkPaid}
                      className="py-2.5 rounded-full bg-indigo-900/80 md:bg-slate-800 border border-indigo-400/40 text-white font-display text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>Mark as Paid</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* All Withdrawal Requests List */}
              <div className="rounded-2xl p-4 bg-gradient-to-b from-[#1a145c]/95 to-[#120d42]/95 md:bg-none md:bg-white border border-indigo-400/40 md:border-slate-200 text-white md:text-slate-900 shadow-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold">All Withdrawal Requests</h3>
                  <select
                    value={wdrTimeFilter}
                    onChange={(e) => setWdrTimeFilter(e.target.value)}
                    className="px-3 py-1 rounded-full bg-indigo-950/80 md:bg-slate-100 border border-indigo-400/40 md:border-slate-200 text-xs font-semibold"
                  >
                    <option>Today</option>
                    <option>This Week</option>
                  </select>
                </div>

                <div className="space-y-2">
                  {withdrawals.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => setSelectedWdrId(w.id)}
                      className={`w-full p-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition border ${
                        activeWithdrawal.id === w.id
                          ? 'bg-indigo-900/75 md:bg-violet-50 border-amber-400/70 md:border-violet-400'
                          : 'bg-indigo-950/55 md:bg-slate-50 border-indigo-400/20 md:border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlayerAvatar name={w.user} initials={w.user.slice(0, 2)} size="sm" />
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold truncate">{w.id}</p>
                          <p className="text-[11px] text-indigo-200 md:text-slate-500 truncate">
                            {w.user}
                          </p>
                        </div>
                      </div>

                      <span className="font-display text-sm font-extrabold">
                        ₹{w.amount.toLocaleString('en-IN')}
                      </span>

                      <span className="hidden sm:block text-[10px] text-indigo-200 md:text-slate-400">
                        {w.shortDate || w.date}
                      </span>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize shrink-0 ${
                          w.status === 'approved'
                            ? 'bg-emerald-500 text-white'
                            : w.status === 'paid'
                            ? 'bg-sky-500 text-white'
                            : w.status === 'rejected'
                            ? 'bg-rose-500 text-white'
                            : 'bg-amber-400 text-slate-950'
                        }`}
                      >
                        {w.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION: REVENUE & COMMISSION (image copy 24.png) ---------------- */}
          {section === 'revenue' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4 max-w-3xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleSectionSelect('dashboard')}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="font-display text-xl font-bold leading-tight">
                    Revenue &amp;<br className="sm:hidden" /> Commission
                  </h2>
                </div>
                <select
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option>This Month</option>
                  <option>This Week</option>
                </select>
              </div>

              {/* 4 Gradient KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-2xl p-4 bg-gradient-to-br from-purple-600 to-indigo-700 text-white shadow-md">
                  <Wallet className="w-6 h-6 text-amber-300 mb-1.5" />
                  <p className="font-display text-xl font-extrabold">
                    ₹{totalRevenueVal.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/90">Total Revenue</p>
                </div>

                <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md">
                  <Coins className="w-6 h-6 text-emerald-100 mb-1.5" />
                  <p className="font-display text-xl font-extrabold">
                    ₹{commissionVal.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/90">Commission Earned ({commissionPct}%)</p>
                </div>

                <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-600 to-indigo-800 text-white shadow-md">
                  <Gamepad2 className="w-6 h-6 text-sky-200 mb-1.5" />
                  <p className="font-display text-xl font-extrabold">
                    {totalChallengesCount.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/90">Total Challenges</p>
                </div>

                <div className="rounded-2xl p-4 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
                  <Users className="w-6 h-6 text-yellow-100 mb-1.5" />
                  <p className="font-display text-xl font-extrabold">
                    ₹{payoutPlayersVal.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/90">Payout to Players</p>
                </div>
              </div>

              {/* Glowing Commission Setting Button (image copy 24.png) */}
              <button
                type="button"
                onClick={() => handleSectionSelect('settings')}
                className="w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-700 text-white font-display text-sm font-bold flex items-center justify-between shadow-[0_6px_24px_rgba(124,58,237,0.45)] hover:brightness-105 transition"
              >
                <span className="flex items-center gap-2.5">
                  <Settings className="w-5 h-5" />
                  <span>Commission Setting</span>
                </span>
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-display text-sm font-bold mb-2">Revenue Trend</h3>
                  <RevenueAreaChart variant="green" />
                </div>
                <div className="p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-display text-sm font-bold mb-2">
                    Pool vs Commission Bar Graph
                  </h3>
                  <CommissionBarChart />
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION: PLAYERS ---------------- */}
          {section === 'players' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
              <h2 className="font-display text-xl font-bold">Players ({players.length})</h2>
              <div className="divide-y divide-slate-100">
                {players.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <PlayerAvatar
                        name={p.name}
                        initials={p.initials}
                        gender={p.gender}
                        gradient={p.avatarBg}
                        size="sm"
                      />
                      <div>
                        <p className="font-display text-sm font-bold text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {p.id} • Win Rate {p.winRate}% • {p.games} Games
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-emerald-600">
                        ₹{Number(p.walletBalance || 0).toLocaleString('en-IN')}
                      </span>
                      <button
                        onClick={() => {
                          onAdjustPlayerWallet(p.id, 100);
                          showToast(`Added ₹100 bonus to ${p.name}`);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-violet-100 hover:bg-violet-200 text-violet-700 text-xs font-bold"
                      >
                        +₹100
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- SECTION: REPORTS ---------------- */}
          {section === 'reports' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
              <h2 className="font-display text-xl font-bold">Reports &amp; Analytics</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-display text-sm font-bold mb-2">Challenge Breakdown</h3>
                  <GameStatsDonut total={totalChallengesCount} />
                </div>
                <div className="p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-display text-sm font-bold mb-2">Weekly Bar Graph</h3>
                  <CommissionBarChart />
                </div>
              </div>
              <div className="p-4 rounded-2xl border border-slate-200">
                <h3 className="font-display text-sm font-bold mb-2">
                  Recent Ledger ({transactions.length})
                </h3>
                <div className="divide-y divide-slate-100 text-xs">
                  {transactions.slice(0, 6).map((t) => (
                    <div key={t.id} className="py-2 flex justify-between">
                      <span className="font-semibold text-slate-700">{t.title}</span>
                      <span
                        className={
                          t.type === 'credit'
                            ? 'text-emerald-600 font-bold'
                            : 'text-rose-600 font-bold'
                        }
                      >
                        {t.type === 'credit' ? '+' : '-'}₹{t.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION: NOTIFICATIONS ---------------- */}
          {section === 'notifications' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-3 max-w-xl">
              <h2 className="font-display text-xl font-bold">Notifications</h2>
              {[
                'New match screenshot uploaded for #LGC58321 (Cloudinary verified).',
                'Withdrawal request #WD98231 (₹2,500) from Rahul Verma is pending.',
                'Priya Sharma completed 510 games with 72% win rate.',
              ].map((msg, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                >
                  {msg}
                </div>
              ))}
            </div>
          )}

          {/* ---------------- SECTION: PROFILE SETTINGS ---------------- */}
          {section === 'settings' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4 max-w-xl">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-violet-600" />
                <h2 className="font-display text-xl font-bold">Profile &amp; Commission Settings</h2>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-display font-bold text-base">
                  AD
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-slate-900">{adminName}</p>
                  <p className="text-xs text-slate-500">admin@ludogamechangers.com</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Admin Display Name
                  </label>
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Platform Commission (%)
                  </label>
                  <input
                    type="number"
                    value={commissionPct}
                    onChange={(e) => setCommissionPct(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
                  />
                </div>

                <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <span className="text-xs font-bold text-slate-700">
                    Automatic Challenge Decision Sync
                  </span>
                  <input
                    type="checkbox"
                    checked={autoDecisionEnabled}
                    onChange={(e) => setAutoDecisionEnabled(e.target.checked)}
                    className="accent-violet-600 w-4 h-4"
                  />
                </label>

                <button
                  onClick={() => showToast('Profile & Commission settings saved')}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-display text-xs font-bold"
                >
                  Save Settings
                </button>
              </div>
            </div>
          )}
        </main>

        {/* ==================== MOBILE FIXED ADMIN FOOTER (NO Games, NO Share!) ==================== */}
        <footer className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0b0938]/95 border-t border-indigo-400/35 px-2 py-2 backdrop-blur-md">
          <div className="flex items-center justify-around">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'decisions', label: 'Challenges', icon: Star },
              { id: 'revenue', label: 'Revenue', icon: BarChart3 },
              { id: 'withdrawals', label: 'Payments', icon: Wallet },
              { id: 'more', label: 'More', icon: MoreHorizontal },
            ].map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() =>
                    item.id === 'more'
                      ? setMobileDrawerOpen(true)
                      : handleSectionSelect(item.id)
                  }
                  className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition ${
                    active
                      ? 'bg-gradient-to-b from-violet-500 to-purple-700 text-white shadow-[0_0_16px_rgba(139,92,246,0.7)]'
                      : 'text-indigo-200/80'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span className="text-[10px] font-semibold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </footer>
      </div>

      {/* Screenshot Zoom Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl p-3 max-w-md w-full space-y-3">
            <img
              src={zoomImage}
              alt="Zoomed screenshot"
              className="w-full rounded-xl max-h-[70vh] object-contain"
            />
            <button
              onClick={() => setZoomImage(null)}
              className="w-full py-2.5 rounded-xl bg-violet-600 text-white font-display text-sm font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
