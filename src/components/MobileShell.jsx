import React from 'react';

const SPARKLES = [
  { top: '8%', left: '12%', delay: '0s', size: 'w-1.5 h-1.5' },
  { top: '14%', left: '84%', delay: '0.6s', size: 'w-2 h-2' },
  { top: '28%', left: '6%', delay: '1.1s', size: 'w-1.5 h-1.5' },
  { top: '34%', left: '92%', delay: '1.7s', size: 'w-1.5 h-1.5' },
  { top: '55%', left: '10%', delay: '0.4s', size: 'w-2 h-2' },
  { top: '64%', left: '88%', delay: '1.3s', size: 'w-1.5 h-1.5' },
  { top: '78%', left: '18%', delay: '0.9s', size: 'w-1.5 h-1.5' },
];

export function MobileShell({ children, footer = null }) {
  return (
    <div className="min-h-dvh w-full flex items-center justify-center bg-[#04061a] sm:py-4 sm:px-3">
      {/* Desktop ambient glow */}
      <div className="fixed inset-0 pointer-events-none hidden sm:block bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.22)_0%,transparent_65%)]" />

      {/* Mobile Viewport Frame */}
      <div className="relative w-full sm:max-w-[420px] h-dvh sm:h-[852px] sm:rounded-[38px] sm:border-[3px] sm:border-indigo-400/40 sm:shadow-[0_24px_80px_rgba(0,0,0,0.9),0_0_45px_rgba(124,58,237,0.26)] royal-bg royal-rays flex flex-col overflow-hidden">
        {/* Ambient Animated Sparkles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {SPARKLES.map((s, idx) => (
            <span
              key={idx}
              style={{ top: s.top, left: s.left, animationDelay: s.delay }}
              className={`absolute ${s.size} rounded-full bg-amber-300 shadow-[0_0_10px_#fde047] animate-twinkle`}
            />
          ))}
        </div>

        {/* Scrollable Screen Content */}
        <div
          className={`flex-1 flex flex-col overflow-y-auto no-scrollbar relative z-10 pt-2 ${
            footer ? 'pb-4' : ''
          }`}
        >
          {children}
        </div>

        {/* Fixed Bottom Footer Navigation */}
        {footer && (
          <div className="relative z-30 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
