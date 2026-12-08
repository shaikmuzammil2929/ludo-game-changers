import React from 'react';
import { StatusBar } from './LudoDecor';

export function MobileShell({ children, showStatusBar = true }) {
  return (
    <div className="min-h-dvh w-full flex items-center justify-center bg-[#04061a] sm:py-4 sm:px-3">
      {/* Desktop subtle ambient glow */}
      <div className="fixed inset-0 pointer-events-none hidden sm:block bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.18)_0%,transparent_65%)]" />

      {/* Mobile Viewport Frame */}
      <div className="relative w-full sm:max-w-[420px] min-h-dvh sm:min-h-[844px] sm:max-h-[880px] sm:rounded-[38px] sm:border-[3px] sm:border-indigo-400/35 sm:shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(124,58,237,0.22)] royal-bg royal-rays flex flex-col overflow-hidden">
        {showStatusBar && <StatusBar />}
        <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
}
