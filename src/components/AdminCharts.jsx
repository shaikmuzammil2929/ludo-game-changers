import React from 'react';

export function MiniLudoBoardIcon({ className = 'w-10 h-10' }) {
  return (
    <div
      className={`${className} rounded-xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-2 grid-rows-2 shrink-0 bg-white p-0.5 gap-0.5`}
    >
      <div className="bg-red-500 rounded-[3px] grid grid-cols-2 gap-0.5 p-0.5">
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
      </div>
      <div className="bg-emerald-500 rounded-[3px] grid grid-cols-2 gap-0.5 p-0.5">
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
      </div>
      <div className="bg-blue-500 rounded-[3px] grid grid-cols-2 gap-0.5 p-0.5">
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
      </div>
      <div className="bg-amber-400 rounded-[3px] grid grid-cols-2 gap-0.5 p-0.5">
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
        <span className="bg-white rounded-full" />
      </div>
    </div>
  );
}

export function RevenueAreaChart({ dark = false, variant = 'purple' }) {
  const points = [
    { label: '1 Dec', val: 28, text: '₹28K' },
    { label: '5 Dec', val: 48, text: '₹48K' },
    { label: '9 Dec', val: 46, text: '₹46K' },
    { label: '13 Dec', val: 78, text: '₹78K' },
    { label: '17 Dec', val: 72, text: '₹72K' },
    { label: '21 Dec', val: 108, text: '₹1.08L' },
    { label: '25 Dec', val: 105, text: '₹1.05L' },
    { label: '29 Dec', val: 132, text: '₹1.32L' },
  ];

  const width = 360;
  const height = 140;
  const padX = 16;
  const padY = 16;
  const maxVal = 150;

  const coords = points.map((p, i) => {
    const x = padX + (i * (width - padX * 2)) / (points.length - 1);
    const y = height - padY - (p.val / maxVal) * (height - padY * 2);
    return { ...p, x, y };
  });

  // Smooth cubic bezier path
  const linePath = coords.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`;

  const strokeColor =
    variant === 'green' ? '#10b981' : dark ? '#e879f9' : '#7c3aed';
  const fillStart =
    variant === 'green'
      ? 'rgba(16, 185, 129, 0.35)'
      : dark
      ? 'rgba(192, 132, 252, 0.48)'
      : 'rgba(124, 58, 237, 0.35)';

  return (
    <div className="w-full">
      <div className="flex">
        <div
          className={`flex flex-col justify-between text-[10px] pr-2 py-2 font-medium ${
            dark ? 'text-indigo-200/80' : 'text-slate-400'
          }`}
        >
          <span>₹1.5L</span>
          <span>₹1.2L</span>
          <span>₹90K</span>
          <span>₹60K</span>
          <span>₹30K</span>
          <span>₹0</span>
        </div>

        <div className="flex-1">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 overflow-visible">
            <defs>
              <linearGradient id={`revGrad-${variant}-${dark}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={fillStart} />
                <stop offset="100%" stopColor="rgba(124, 58, 237, 0.02)" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            {[0.15, 0.35, 0.55, 0.75, 0.92].map((ratio, idx) => (
              <line
                key={idx}
                x1={padX}
                y1={height * ratio}
                x2={width - padX}
                y2={height * ratio}
                stroke={dark ? 'rgba(255,255,255,0.12)' : '#e2e8f0'}
                strokeWidth="1"
              />
            ))}

            {/* Area & Line */}
            <path d={areaPath} fill={`url(#revGrad-${variant}-${dark})`} />
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="3"
              strokeLinecap="round"
            />

            {/* Data Dots */}
            {coords.map((pt, i) => (
              <g key={i}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4.2"
                  fill={dark ? '#ffffff' : '#ffffff'}
                  stroke={strokeColor}
                  strokeWidth="2.5"
                >
                  <title>{`${pt.label}: ${pt.text}`}</title>
                </circle>
              </g>
            ))}
          </svg>

          <div
            className={`flex justify-between text-[10px] px-2 pt-1 font-medium ${
              dark ? 'text-indigo-200/80' : 'text-slate-500'
            }`}
          >
            {points.filter((_, i) => i % 2 === 0 || i === points.length - 1).map((p) => (
              <span key={p.label}>{p.label}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function GameStatsDonut({ total = 3842, completedPct = 76, cancelledPct = 12, disputedPct = 7, inProgressPct = 5 }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: 'Completed', pct: completedPct, color: '#10b981', dot: 'bg-emerald-500' },
    { label: 'Cancelled', pct: cancelledPct, color: '#3b82f6', dot: 'bg-blue-500' },
    { label: 'Disputed', pct: disputedPct, color: '#f59e0b', dot: 'bg-amber-500' },
    { label: 'In Progress', pct: inProgressPct, color: '#8b5cf6', dot: 'bg-violet-500' },
  ];

  let offset = 0;

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
          {segments.map((seg) => {
            const dash = (seg.pct / 100) * circumference;
            const el = (
              <circle
                key={seg.label}
                cx="56"
                cy="56"
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-lg font-extrabold text-slate-900 leading-none">
            {total.toLocaleString('en-IN')}
          </span>
          <span className="text-[10px] font-semibold text-slate-500 mt-0.5">Challenges</span>
        </div>
      </div>

      <div className="flex-1 space-y-1.5 text-xs">
        {segments.map((s) => (
          <div key={s.label} className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-slate-600 font-medium">
              <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
              <span>{s.label}</span>
            </span>
            <span className="font-bold text-slate-900">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CommissionBarChart() {
  const bars = [
    { day: 'Mon', rev: 55, comm: 22 },
    { day: 'Tue', rev: 72, comm: 28 },
    { day: 'Wed', rev: 64, comm: 25 },
    { day: 'Thu', rev: 85, comm: 34 },
    { day: 'Fri', rev: 78, comm: 31 },
    { day: 'Sat', rev: 94, comm: 39 },
    { day: 'Sun', rev: 100, comm: 44 },
  ];

  return (
    <div className="w-full pt-2">
      <div className="h-36 flex items-end justify-between gap-2 px-1 border-b border-slate-200 pb-1">
        {bars.map((b) => (
          <div key={b.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div className="w-full flex items-end justify-center gap-1 h-full">
              <div
                style={{ height: `${b.rev}%` }}
                title={`Revenue: ₹${b.rev}K`}
                className="w-3 rounded-t-md bg-gradient-to-t from-indigo-600 to-purple-500 transition-all"
              />
              <div
                style={{ height: `${b.comm}%` }}
                title={`Commission: ₹${b.comm}K`}
                className="w-3 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between px-1 pt-1.5 text-[11px] font-medium text-slate-500">
        {bars.map((b) => (
          <span key={b.day} className="flex-1 text-center">
            {b.day}
          </span>
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 mt-2 text-[11px] font-semibold text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-purple-600" /> Gross Pool
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> 20% Commission
        </span>
      </div>
    </div>
  );
}
