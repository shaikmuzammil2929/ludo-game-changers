import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Star,
  Gavel,
  CreditCard,
  BarChart3,
  Share2,
  TrendingUp,
  Bell,
  Settings,
  Menu,
  Search,
  ChevronRight,
  Check,
  X,
  Copy,
  Plus,
  ZoomIn,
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
  { id: 'players', label: 'Players', icon: Users },
  { id: 'games', label: 'Games', icon: Briefcase },
  { id: 'challenges', label: 'Challenges', icon: Star },
  { id: 'decisions', label: 'Game Decisions', icon: Gavel },
  { id: 'withdrawals', label: 'Withdrawals', icon: CreditCard },
  { id: 'revenue', label: 'Revenue & Commission', icon: BarChart3 },
  { id: 'share-codes', label: 'Share Codes', icon: Share2 },
  { id: 'reports', label: 'Reports', icon: TrendingUp },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminPanelScreen({
  players,
  matches,
  transactions,
  withdrawals,
  shareCodes,
  onBackToApp,
  onApproveMatch,
  onRejectMatch,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onGenerateShareCode,
  onAdjustPlayerWallet,
}) {
  const [section, setSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [timeframe, setTimeframe] = useState('This Month');

  // Sub-section states
  const [gameTab, setGameTab] = useState('all');
  const [selectedMatchId, setSelectedMatchId] = useState(matches[0]?.id || '#LC98273');
  const [decisionTab, setDecisionTab] = useState('screenshots');
  const [decisionRadio, setDecisionRadio] = useState('approve');
  const [decisionRemarks, setDecisionRemarks] = useState('');
  const [withdrawTab, setWithdrawTab] = useState('pending');
  const [codeTab, setCodeTab] = useState('all');
  const [zoomImage, setZoomImage] = useState(null);
  const [toast, setToast] = useState('');
  const [commissionPct, setCommissionPct] = useState(20);
  const [autoDecisionEnabled, setAutoDecisionEnabled] = useState(true);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  // Live metrics combined with base dashboard stats
  const livePendingDecisions = matches.filter((m) => m.status === 'under_review');
  const liveCompleted = matches.filter((m) => m.status === 'verified');
  const livePendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');

  const totalRevenueVal = 124560 + liveCompleted.reduce((s, m) => s + Number(m.total || 0), 0);
  const commissionVal = Math.round((totalRevenueVal * commissionPct) / 100);
  const totalChallengesCount = 3842 + matches.length;
  const completedCount = 2916 + liveCompleted.length;
  const pendingDecisionCount = 126 + livePendingDecisions.length;
  const withdrawalCount = 42 + livePendingWithdrawals.length;

  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) || matches[0],
    [matches, selectedMatchId]
  );

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      const q = globalSearch.toLowerCase();
      const matchesQuery =
        !q ||
        m.id.toLowerCase().includes(q) ||
        m.opponent.toLowerCase().includes(q) ||
        (m.creator || '').toLowerCase().includes(q) ||
        m.mode.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (gameTab === 'ongoing') return m.status === 'confirmed' || m.status === 'under_review' || m.status === 'pending_payment';
      if (gameTab === 'completed') return m.status === 'verified';
      return true;
    });
  }, [matches, globalSearch, gameTab]);

  const filteredWithdrawals = useMemo(() => {
    return withdrawals.filter((w) => {
      const q = globalSearch.toLowerCase();
      const matchesQ = !q || w.user.toLowerCase().includes(q) || w.id.toLowerCase().includes(q);
      return matchesQ && w.status === withdrawTab;
    });
  }, [withdrawals, globalSearch, withdrawTab]);

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Copied code ${code}`);
  };

  const openDecisionForMatch = (matchId) => {
    setSelectedMatchId(matchId);
    setSection('decisions');
    setMobileDrawerOpen(false);
  };

  const handleSettleDecision = () => {
    if (!selectedMatch) return;
    if (decisionRadio === 'approve') {
      onApproveMatch(selectedMatch.id);
      showToast(`Approved & settled ${selectedMatch.id}`);
    } else {
      onRejectMatch(selectedMatch.id);
      showToast(`Rejected ${selectedMatch.id}`);
    }
    setDecisionRemarks('');
  };

  const handleSectionSelect = (id) => {
    setSection(id);
    setMobileDrawerOpen(false);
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

      {/* ==================== DESKTOP SIDEBAR (image copy 19.png) ==================== */}
      <aside
        className={`hidden md:flex flex-col shrink-0 transition-all duration-200 bg-gradient-to-b from-[#130d45] via-[#0e0936] to-[#080624] text-white border-r border-indigo-900/60 ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {/* Brand Header */}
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

        {/* Navigation Links */}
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

        {/* Return to Player App */}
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
        {/* MOBILE TOP BAR (image copy 18.png) */}
        <header className="md:hidden px-4 pt-3 pb-2 flex items-center justify-between">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open menu"
            className="w-10 h-10 rounded-full bg-indigo-900/70 border border-indigo-400/45 flex items-center justify-center text-white"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="flex items-end -space-x-1">
              <Dice3D className="w-6 h-6 -rotate-12" />
            </div>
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

        {/* DESKTOP TOP BAR (image copy 19.png) */}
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
                placeholder="Search by Game Code, Player, Transaction..."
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

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center font-display font-bold text-sm">
                AD
              </div>
              <div className="leading-tight">
                <p className="text-sm font-bold text-slate-900">Admin</p>
                <p className="text-[11px] text-slate-500">Super Admin</p>
              </div>
            </div>
          </div>
        </header>

        {/* ==================== SCROLLABLE CONTENT ==================== */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-8 space-y-5 overflow-y-auto">
          {/* ---------------- SECTION: DASHBOARD ---------------- */}
          {section === 'dashboard' && (
            <>
              {/* Desktop Header Row */}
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

              {/* 6 Gradient KPI Cards (image copy 18.png on mobile, image copy 19.png on desktop) */}
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5 md:gap-3.5">
                {/* 1. Total Revenue */}
                <button
                  onClick={() => handleSectionSelect('revenue')}
                  className="text-left rounded-2xl p-3 md:p-3.5 bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-700 text-white shadow-lg border border-purple-300/30 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2">
                    <Wallet className="w-6 h-6 md:w-7 md:h-7 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-base md:text-lg font-extrabold leading-tight truncate">
                        ₹{totalRevenueVal.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-white/85 truncate">
                        Total Revenue
                      </p>
                    </div>
                  </div>
                </button>

                {/* 2. Commission Earned */}
                <button
                  onClick={() => handleSectionSelect('revenue')}
                  className="text-left rounded-2xl p-3 md:p-3.5 bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg border border-emerald-300/30 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2">
                    <Coins className="w-6 h-6 md:w-7 md:h-7 text-emerald-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-base md:text-lg font-extrabold leading-tight truncate">
                        ₹{commissionVal.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-white/85 truncate">
                        Commission ({commissionPct}%)
                      </p>
                    </div>
                  </div>
                </button>

                {/* 3. Total Challenges */}
                <button
                  onClick={() => handleSectionSelect('challenges')}
                  className="text-left rounded-2xl p-3 md:p-3.5 bg-gradient-to-br from-blue-600 to-indigo-800 text-white shadow-lg border border-blue-300/30 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2">
                    <Gamepad2 className="w-6 h-6 md:w-7 md:h-7 text-sky-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-base md:text-lg font-extrabold leading-tight">
                        {totalChallengesCount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-white/85 truncate">
                        Total Challenges
                      </p>
                    </div>
                  </div>
                </button>

                {/* 4. Completed */}
                <button
                  onClick={() => {
                    setGameTab('completed');
                    handleSectionSelect('games');
                  }}
                  className="col-span-1.5 sm:col-span-1 text-left rounded-2xl p-3 md:p-3.5 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg border border-amber-200/40 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2">
                    <Trophy className="w-6 h-6 md:w-7 md:h-7 text-yellow-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-base md:text-lg font-extrabold leading-tight">
                        {completedCount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-white/90 truncate">Completed</p>
                    </div>
                  </div>
                </button>

                {/* 5. Decision Pending */}
                <button
                  onClick={() => handleSectionSelect('decisions')}
                  className="text-left rounded-2xl p-3 md:p-3.5 bg-gradient-to-br from-pink-500 to-rose-700 text-white shadow-lg border border-pink-300/35 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-6 h-6 md:w-7 md:h-7 text-pink-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-base md:text-lg font-extrabold leading-tight">
                        {pendingDecisionCount}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-white/90 truncate">
                        Decision Pending
                      </p>
                    </div>
                  </div>
                </button>

                {/* 6. Withdrawal Requests */}
                <button
                  onClick={() => handleSectionSelect('withdrawals')}
                  className="col-span-1 md:col-span-1 text-left rounded-2xl p-3 md:p-3.5 bg-gradient-to-br from-cyan-500 to-blue-700 text-white shadow-lg border border-cyan-300/35 hover:scale-[1.02] transition"
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-6 h-6 md:w-7 md:h-7 text-cyan-100 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-display text-base md:text-lg font-extrabold leading-tight">
                        {withdrawalCount}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-white/90 truncate">
                        Withdrawals
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              {/* Mobile Revenue Trend Card (image copy 18.png) */}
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

              {/* Mobile Quick Actions Grid (image copy 18.png) */}
              <div className="md:hidden space-y-2.5">
                <h3 className="font-display text-base font-bold text-white">Quick Actions</h3>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'games', label: 'Games', icon: Gamepad2, color: 'text-sky-300' },
                    { id: 'challenges', label: 'Challenges', icon: Star, color: 'text-pink-300' },
                    { id: 'decisions', label: 'Game Decisions', icon: Gavel, color: 'text-amber-300' },
                    { id: 'withdrawals', label: 'Withdrawals', icon: CreditCard, color: 'text-amber-400' },
                    { id: 'revenue', label: 'Revenue', icon: BarChart3, color: 'text-orange-300' },
                    { id: 'share-codes', label: 'Share Codes', icon: Share2, color: 'text-emerald-300' },
                    { id: 'players', label: 'Players', icon: Users, color: 'text-indigo-200' },
                    { id: 'settings', label: 'Settings', icon: Settings, color: 'text-slate-200' },
                  ].map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.id}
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

              {/* DESKTOP CHARTS ROW (image copy 19.png) */}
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
                        ₹{(totalRevenueVal - commissionVal).toLocaleString('en-IN')}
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

              {/* DESKTOP BOTTOM ROW: Recent Challenges + Pending Game Decisions (image copy 19.png) */}
              <div className="hidden md:grid grid-cols-12 gap-4">
                {/* Recent Challenges Table */}
                <div className="col-span-7 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Recent Challenges
                    </h3>
                    <button
                      onClick={() => handleSectionSelect('challenges')}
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
                          <th className="py-2 pr-2">Game Code</th>
                          <th className="py-2 pr-2">Type</th>
                          <th className="py-2 pr-2">Entry</th>
                          <th className="py-2 pr-2">Players</th>
                          <th className="py-2 pr-2">Status</th>
                          <th className="py-2 text-right">Share Code</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredMatches.slice(0, 5).map((m, idx) => (
                          <tr key={m.id} className="hover:bg-slate-50/80">
                            <td className="py-2.5 pr-2 font-semibold text-slate-500">{idx + 1}</td>
                            <td className="py-2.5 pr-2">
                              <button
                                onClick={() => openDecisionForMatch(m.id)}
                                className="flex items-center gap-2 font-bold text-slate-900 hover:text-violet-600"
                              >
                                <MiniLudoBoardIcon className="w-7 h-7" />
                                <span>{m.id}</span>
                              </button>
                            </td>
                            <td className="py-2.5 pr-2 text-slate-600">{m.mode}</td>
                            <td className="py-2.5 pr-2 font-bold text-slate-900">₹{m.stake}</td>
                            <td className="py-2.5 pr-2 text-slate-600">{m.playersCount || 2}</td>
                            <td className="py-2.5 pr-2">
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
                                  ? 'Completed'
                                  : m.status === 'under_review'
                                  ? 'Decision Pending'
                                  : m.status === 'rejected'
                                  ? 'Rejected'
                                  : 'In Progress'}
                              </span>
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                onClick={() => handleCopyCode(m.id)}
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                                title="Copy Game Code"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pending Game Decisions */}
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
                          onClick={() => openDecisionForMatch(m.id)}
                          className="flex items-center gap-2.5 text-left min-w-0"
                        >
                          <div className="relative w-14 h-11 rounded-lg overflow-hidden bg-indigo-950 shrink-0 border border-slate-200">
                            {m.screenshotUrl ? (
                              <img
                                src={m.screenshotUrl}
                                alt={m.id}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600 via-emerald-500 to-red-500">
                                <MiniLudoBoardIcon className="w-7 h-7" />
                              </div>
                            )}
                            <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[9px] text-white text-center font-semibold py-0.5">
                              {m.screenshotUrl ? '1 Screenshot' : '2 Screenshots'}
                            </span>
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              Game Code: {m.id}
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

          {/* ---------------- SECTION: GAMES / CHALLENGES (image copy 17.png) ---------------- */}
          {(section === 'games' || section === 'challenges') && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleSectionSelect('dashboard')}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="font-display text-xl font-bold">
                    {section === 'games' ? 'Games' : 'Game Challenges'}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: `All Games (${matches.length})` },
                  { id: 'ongoing', label: `Ongoing (${matches.filter((m) => m.status !== 'verified').length})` },
                  { id: 'completed', label: `Completed (${matches.filter((m) => m.status === 'verified').length})` },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setGameTab(t.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${
                      gameTab === t.id
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search by Game Code / Player / Date"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="divide-y divide-slate-100">
                {filteredMatches.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => openDecisionForMatch(m.id)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 px-2 rounded-xl transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MiniLudoBoardIcon />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-slate-900">
                          Game {m.id}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {m.mode} • ₹{m.stake} • vs {m.opponent}
                        </p>
                        <p className="text-[11px] text-slate-400">{m.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          m.status === 'verified'
                            ? 'bg-emerald-500 text-white'
                            : m.status === 'under_review'
                            ? 'bg-amber-400 text-slate-950'
                            : m.status === 'rejected'
                            ? 'bg-rose-500 text-white'
                            : 'bg-violet-600 text-white'
                        }`}
                      >
                        {m.status === 'verified'
                          ? 'Completed'
                          : m.status === 'under_review'
                          ? 'Pending'
                          : m.status === 'rejected'
                          ? 'Rejected'
                          : 'In Progress'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ---------------- SECTION: GAME DECISION (image copy 17.png top-right) ---------------- */}
          {section === 'decisions' && selectedMatch && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4 max-w-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleSectionSelect('games')}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="font-display text-xl font-bold">Game Decision</h2>
                </div>
                <select
                  value={selectedMatch.id}
                  onChange={(e) => setSelectedMatchId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
                >
                  {matches.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <MiniLudoBoardIcon className="w-14 h-14" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-base font-bold text-slate-900">
                      Game Code: {selectedMatch.id}
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold">
                      {selectedMatch.status === 'verified' ? 'Completed' : 'Under Review'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Match Type: {selectedMatch.mode} &nbsp;•&nbsp; Entry: ₹{selectedMatch.stake}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Played On: {selectedMatch.date}
                  </p>
                </div>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'screenshots', label: 'Game Screenshots' },
                  { id: 'players', label: 'Players' },
                  { id: 'details', label: 'Match Details' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setDecisionTab(t.id)}
                    className={`py-2 rounded-full text-xs font-bold transition ${
                      decisionTab === t.id
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {decisionTab === 'screenshots' && (
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    {
                      title: 'WINNER',
                      src: selectedMatch.screenshotUrl || '/assets/logo.png',
                    },
                    {
                      title: 'Ludo Board',
                      src: selectedMatch.screenshotUrl || '/assets/logo.png',
                    },
                    {
                      title: 'Game Over — Player 1',
                      src: selectedMatch.screenshotUrl || '/assets/logo.png',
                    },
                  ].map((shot, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setZoomImage(shot.src)}
                      className="relative h-28 rounded-xl overflow-hidden border border-slate-200 bg-indigo-950 group"
                    >
                      <img
                        src={shot.src}
                        alt={shot.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                      <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center">
                        <ZoomIn className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {decisionTab === 'players' && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Creator</span>
                    <span className="font-bold">{selectedMatch.creator || 'Muzammil'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Opponent</span>
                    <span className="font-bold">{selectedMatch.opponent}</span>
                  </div>
                </div>
              )}

              {decisionTab === 'details' && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Prize Pool</span>
                    <span className="font-bold text-emerald-600">₹{selectedMatch.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Platform Commission ({commissionPct}%)</span>
                    <span className="font-bold">
                      ₹{Math.round((selectedMatch.total * commissionPct) / 100)}
                    </span>
                  </div>
                </div>
              )}

              {/* Decision Controls */}
              <div className="space-y-3 pt-1">
                <p className="font-display text-sm font-bold text-slate-900">Decision</p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="decision"
                      checked={decisionRadio === 'approve'}
                      onChange={() => setDecisionRadio('approve')}
                      className="accent-violet-600"
                    />
                    <span>Approve Result (Declare Winner)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="decision"
                      checked={decisionRadio === 'reject'}
                      onChange={() => setDecisionRadio('reject')}
                      className="accent-rose-600"
                    />
                    <span>Reject / Re-verify</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Remarks (Optional)
                  </label>
                  <input
                    type="text"
                    value={decisionRemarks}
                    onChange={(e) => setDecisionRemarks(e.target.value)}
                    placeholder="Enter remarks..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onRejectMatch(selectedMatch.id);
                      showToast(`Rejected ${selectedMatch.id}`);
                    }}
                    className="py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-display text-sm font-bold transition"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={handleSettleDecision}
                    className="py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-display text-sm font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Approve &amp; Settle</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION: WITHDRAWAL REQUESTS (image copy 17.png) ---------------- */}
          {section === 'withdrawals' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => handleSectionSelect('dashboard')}
                  className="p-1.5 rounded-lg hover:bg-slate-100"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="font-display text-xl font-bold">Withdrawal Requests</h2>
              </div>

              <div className="flex items-center gap-2">
                {['pending', 'approved', 'rejected'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setWithdrawTab(t)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition ${
                      withdrawTab === t
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t} ({withdrawals.filter((w) => w.status === t).length})
                  </button>
                ))}
              </div>

              <div className="divide-y divide-slate-100">
                {filteredWithdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full ${w.color || 'bg-indigo-600'} text-white font-display font-bold text-sm flex items-center justify-center shrink-0`}
                      >
                        {w.user.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-slate-900">{w.user}</p>
                        <p className="text-[11px] text-slate-500">
                          Req ID: {w.id} • {w.upi}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="font-display text-sm font-extrabold text-slate-900">
                          ₹{w.amount.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[10px] text-slate-400">{w.date}</p>
                      </div>

                      {w.status === 'pending' ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              onApproveWithdrawal(w.id);
                              showToast(`Approved withdrawal ${w.id}`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              onRejectWithdrawal(w.id);
                              showToast(`Rejected withdrawal ${w.id}`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-600 text-xs font-bold"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                            w.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {w.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}

                {filteredWithdrawals.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-400">
                    No {withdrawTab} withdrawal requests.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* ---------------- SECTION: REVENUE & COMMISSION (image copy 17.png) ---------------- */}
          {section === 'revenue' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleSectionSelect('dashboard')}
                    className="p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <h2 className="font-display text-xl font-bold">Revenue &amp; Commission</h2>
                </div>
                <span className="px-3 py-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">
                  {timeframe}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-2xl p-4 bg-gradient-to-br from-purple-600 to-indigo-700 text-white">
                  <p className="font-display text-xl font-extrabold">
                    ₹{totalRevenueVal.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/85">Total Revenue</p>
                </div>
                <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
                  <p className="font-display text-xl font-extrabold">
                    ₹{commissionVal.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/85">Commission Earned ({commissionPct}%)</p>
                </div>
                <div className="rounded-2xl p-4 bg-gradient-to-br from-blue-600 to-indigo-800 text-white">
                  <p className="font-display text-xl font-extrabold">
                    {totalChallengesCount.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/85">Total Challenges</p>
                </div>
                <div className="rounded-2xl p-4 bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                  <p className="font-display text-xl font-extrabold">
                    ₹{(totalRevenueVal - commissionVal).toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-white/85">Payout to Players</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-display text-sm font-bold mb-2">Revenue Trend</h3>
                  <RevenueAreaChart variant="green" />
                </div>
                <div className="p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-display text-sm font-bold mb-2">
                    Daily Pool vs Commission Bar Graph
                  </h3>
                  <CommissionBarChart />
                </div>
              </div>
            </div>
          )}

          {/* ---------------- SECTION: SHARE CODES (image copy 17.png) ---------------- */}
          {section === 'share-codes' && (
            <div className="grid md:grid-cols-12 gap-4">
              <div className="md:col-span-7 bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => handleSectionSelect('dashboard')}
                      className="p-1.5 rounded-lg hover:bg-slate-100"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h2 className="font-display text-xl font-bold">Share Codes</h2>
                  </div>
                  <button
                    onClick={() => {
                      const code = `LUDO${Math.floor(100 + Math.random() * 899)}`;
                      onGenerateShareCode(code);
                      showToast(`Generated ${code}`);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Generate Code
                  </button>
                </div>

                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100">
                      <th className="py-2">Code</th>
                      <th className="py-2">Reward</th>
                      <th className="py-2">Uses</th>
                      <th className="py-2">Status</th>
                      <th className="py-2 text-right">Copy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {shareCodes.map((c) => (
                      <tr key={c.code}>
                        <td className="py-3 font-display font-bold text-slate-900">{c.code}</td>
                        <td className="py-3 font-semibold text-slate-700">₹{c.reward}</td>
                        <td className="py-3 text-slate-600">{c.uses}</td>
                        <td className="py-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold">
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleCopyCode(c.code)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100"
                          >
                            <Copy className="w-3.5 h-3.5 text-slate-600" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:col-span-5 bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-display text-lg font-bold">Game Codes</h3>
                <div className="flex gap-2">
                  {['all', 'active', 'expired'].map((t) => (
                    <button
                      key={t}
                      onClick={() => setCodeTab(t)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize ${
                        codeTab === t ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {t} Codes
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {matches.slice(0, 4).map((m) => (
                    <div
                      key={m.id}
                      className="p-3 rounded-xl border border-slate-100 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <MiniLudoBoardIcon className="w-9 h-9" />
                        <div>
                          <p className="font-display text-xs font-bold">{m.id}</p>
                          <p className="text-[11px] text-slate-500">
                            {m.mode} • ₹{m.stake}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopyCode(m.id)}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100"
                      >
                        <Copy className="w-3.5 h-3.5 text-slate-600" />
                      </button>
                    </div>
                  ))}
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
                      <span className={t.type === 'credit' ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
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
                'New match screenshot uploaded for #LC98273 (Cloudinary verified).',
                'Withdrawal request WDR87421 (₹2,000) from Ramesh K. is pending.',
                'Priya Sharma completed 510 games with 72% win rate.',
              ].map((msg, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
                  {msg}
                </div>
              ))}
            </div>
          )}

          {/* ---------------- SECTION: SETTINGS ---------------- */}
          {section === 'settings' && (
            <div className="bg-white text-slate-900 rounded-2xl p-4 md:p-5 border border-slate-200 shadow-xs space-y-4 max-w-xl">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-violet-600" />
                <h2 className="font-display text-xl font-bold">Platform Settings</h2>
              </div>

              <div className="space-y-3 text-sm">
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
                  onClick={() => showToast('Settings saved to Supabase')}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-display text-xs font-bold"
                >
                  Save Settings
                </button>
              </div>
            </div>
          )}
        </main>

        {/* ==================== MOBILE FIXED ADMIN FOOTER (image copy 18.png) ==================== */}
        <footer className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0b0938]/95 border-t border-indigo-400/35 px-2 py-2 backdrop-blur-md">
          <div className="flex items-center justify-around">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'games', label: 'Games', icon: Gamepad2 },
              { id: 'challenges', label: 'Challenges', icon: Star },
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
            <img src={zoomImage} alt="Zoomed screenshot" className="w-full rounded-xl max-h-[70vh] object-contain" />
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
