import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, Check, Loader2 } from 'lucide-react';
import { BottomBoardDecor, LudoCrestLogo } from '../components/LudoDecor';
import { supabase } from '../lib/supabase';

export function LoginScreen({ onLoginSuccess, onGoRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (authErr) {
        setError(authErr.message);
        return;
      }
      if (data?.user) {
        await onLoginSuccess(data.user);
      }
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setSuccessMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Enter your registered email address first to reset your password.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Failed to send reset email.');
      } else {
        setSuccessMsg(json?.message || `Password reset link sent to ${cleanEmail}.`);
      }
    } catch (err) {
      setError(err?.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const { data, error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setLoading(false);
        return;
      }
      if (data?.url) {
        window.location.assign(data.url);
      }
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-5 pt-2 pb-4 flex flex-col items-center">
        <LudoCrestLogo compact />

        <div className="text-center mt-3 mb-4">
          <h2 className="font-display text-2xl font-bold text-white">
            Login to Your <span className="text-amber-400">Account</span>
          </h2>
          <p className="text-sm text-indigo-100/90 mt-0.5">
            Welcome back, Champion! 👑
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-3">
          <div className="royal-input rounded-full px-4 py-3 flex items-center gap-3">
            <Mail className="w-5 h-5 text-white/90 shrink-0" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email"
              autoComplete="email"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
            />
          </div>

          <div className="royal-input rounded-full px-4 py-3 flex items-center gap-3">
            <Lock className="w-5 h-5 text-white/90 shrink-0" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              autoComplete="current-password"
              className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="text-indigo-200 hover:text-white transition"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
          </div>

          {error && (
            <p className="text-xs text-rose-300 bg-rose-950/60 border border-rose-400/40 rounded-xl px-3 py-2 text-center font-medium">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-400/40 rounded-xl px-3 py-2 text-center font-medium">
              {successMsg}
            </p>
          )}

          <div className="flex items-center justify-between px-1 pt-0.5 text-xs">
            <button
              type="button"
              onClick={() => setRememberMe((r) => !r)}
              className="flex items-center gap-2 text-white/95"
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition ${
                  rememberMe
                    ? 'bg-blue-500 border-blue-300 text-white'
                    : 'bg-indigo-950/80 border-indigo-400/60'
                }`}
              >
                {rememberMe && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
              <span>Remember Me</span>
            </button>

            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={loading}
              className="text-amber-400 underline underline-offset-2 font-medium hover:text-amber-300"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5 stroke-[2.5]" />}
            <span>{loading ? 'Signing in...' : 'Login'}</span>
          </button>
        </form>

        <div className="w-full flex items-center gap-3 my-3.5">
          <span className="h-[1px] flex-1 bg-indigo-300/35" />
          <span className="text-xs font-bold text-white/90">OR</span>
          <span className="h-[1px] flex-1 bg-indigo-300/35" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full rounded-full py-3 bg-white text-slate-900 font-semibold text-sm flex items-center justify-center gap-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.4)] hover:bg-slate-100 active:scale-[0.98] transition disabled:opacity-70"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.6 2.8C6.1 7.3 8.8 5 12 5z" />
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" />
            <path fill="#FBBC05" d="M5.2 14.8c-.2-.8-.4-1.6-.4-2.8s.2-2 .4-2.8L1.6 6.4C.6 8.4 0 10.6 0 12s.6 3.6 1.6 5.6l3.6-2.8z" />
            <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.9-2.2-6.8-5.1l-3.6 2.8C3.5 19.9 7.4 23 12 23z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        <p className="text-sm text-white/90 mt-4">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onGoRegister}
            className="text-amber-400 font-bold underline underline-offset-2 hover:text-amber-300"
          >
            Register Now
          </button>
        </p>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
