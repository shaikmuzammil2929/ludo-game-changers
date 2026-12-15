import React, { useState } from 'react';
import { Lock, Eye, EyeOff, CheckCircle2, Loader2 } from 'lucide-react';
import { BottomBoardDecor, LudoCrestLogo } from '../components/LudoDecor';
import { supabase } from '../lib/supabase';

export function ResetPasswordScreen({ onDone }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const resetToken = params.get('reset_token');

      if (resetToken) {
        const res = await fetch('/api/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: resetToken, password }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json?.error || 'Invalid or expired reset link.');
          return;
        }
        window.history.replaceState(null, '', '/');
        setSuccess('Password updated successfully! Redirecting to login...');
        setTimeout(() => onDone(), 1500);
        return;
      }

      const { error: updErr } = await supabase.auth.updateUser({ password });
      if (updErr) {
        setError(updErr.message);
        return;
      }
      setSuccess('Password updated successfully! Redirecting to login...');
      setTimeout(() => onDone(), 1500);
    } catch (err) {
      setError(err?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-5 pt-4 pb-4 flex flex-col items-center">
        <LudoCrestLogo compact />
        <h2 className="font-display text-2xl font-bold text-white mt-4">
          Reset <span className="text-amber-400">Password</span>
        </h2>
        <p className="text-xs text-indigo-100/85 mt-1 mb-4">
          Create a strong new password for your account.
        </p>

        <form onSubmit={handleReset} className="w-full space-y-3">
          <div className="royal-input rounded-full px-4 py-3 flex items-center gap-3">
            <Lock className="w-5 h-5 text-white/90 shrink-0" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Password"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="text-indigo-200 hover:text-white"
            >
              {showPass ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
          </div>

          <div className="royal-input rounded-full px-4 py-3 flex items-center gap-3">
            <Lock className="w-5 h-5 text-white/90 shrink-0" />
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm New Password"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-rose-300 text-center font-medium">{error}</p>}
          {success && <p className="text-xs text-emerald-300 text-center font-medium">{success}</p>}

          <button
            type="submit"
            disabled={loading}
            className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            <span>Update Password</span>
          </button>
        </form>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
