import React, { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, UserPlus, Check, Loader2, ShieldCheck } from 'lucide-react';
import { BottomBoardDecor, Dice3D, LudoCrestLogo } from '../components/LudoDecor';
import { supabase } from '../lib/supabase';

export function RegisterScreen({ onRegisterSuccess, onGoLogin }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // OTP Verification state
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreed) {
      setError('Please accept the Terms & Conditions.');
      return;
    }

    setLoading(true);
    try {
      const otpRes = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, purpose: 'signup' }),
      });
      const otpJson = await otpRes.json();
      if (!otpRes.ok) {
        setError(otpJson?.error || 'Failed to send verification OTP.');
        return;
      }

      setOtpStep(true);
      setInfoMsg(`6-digit OTP sent to ${cleanEmail}. Check your inbox.`);
    } catch (err) {
      setError(err?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!otpCode.trim()) {
      setError('Enter the verification code sent to your email.');
      return;
    }
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const verifyRes = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: otpCode.trim() }),
      });
      const verifyJson = await verifyRes.json();
      if (!verifyRes.ok || !verifyJson?.verified) {
        setError(verifyJson?.error || 'Invalid or expired OTP.');
        return;
      }

      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      if (signUpErr) {
        setError(signUpErr.message);
        return;
      }

      await onRegisterSuccess({
        fullName: fullName.trim(),
        email: cleanEmail,
        authUser: data?.user || { email: cleanEmail },
      });
    } catch (err) {
      setError(err?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), purpose: 'signup' }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || 'Failed to resend OTP.');
      } else {
        setInfoMsg('A new OTP has been sent to your email inbox.');
      }
    } catch (err) {
      setError(err?.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between relative animate-screen-enter">
      <Dice3D className="w-10 h-10 absolute top-16 left-3 -rotate-12 opacity-90 pointer-events-none animate-float-slow" />
      <Dice3D red className="w-10 h-10 absolute top-16 right-3 rotate-12 opacity-90 pointer-events-none animate-float-reverse" />

      <div className="px-5 pt-2 pb-3 flex flex-col items-center">
        <LudoCrestLogo compact />

        <div className="text-center mt-2.5 mb-3.5">
          <div className="flex items-center justify-center gap-2">
            <span className="h-[1px] w-7 bg-gradient-to-r from-transparent to-amber-400" />
            <h2 className="font-display text-2xl font-bold text-white">
              {otpStep ? 'Verify' : 'Create New'}{' '}
              <span className="text-amber-400">{otpStep ? 'Email OTP' : 'Account'}</span>
            </h2>
            <span className="h-[1px] w-7 bg-gradient-to-l from-transparent to-amber-400" />
          </div>
          <p className="text-xs text-indigo-100/85 mt-1 max-w-[260px] mx-auto">
            {otpStep
              ? 'Check your inbox and enter the verification code.'
              : 'Join Ludo Game Changers and start playing challenges!'}
          </p>
        </div>

        {otpStep ? (
          <form onSubmit={handleVerifyOtp} className="w-full space-y-3">
            <div className="royal-input rounded-full px-4 py-3 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit Email OTP"
                className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none tracking-widest"
              />
            </div>

            {error && (
              <p className="text-xs text-rose-300 bg-rose-950/60 border border-rose-400/40 rounded-xl px-3 py-2 text-center font-medium">
                {error}
              </p>
            )}
            {infoMsg && <p className="text-xs text-emerald-300 text-center font-medium">{infoMsg}</p>}

            <button
              type="submit"
              disabled={loading}
              className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
              <span>Verify &amp; Continue</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleResendOtp}
              className="w-full text-center text-xs text-amber-300 underline font-semibold"
            >
              Resend OTP
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="w-full space-y-2.5">
            <div className="royal-input rounded-full px-4 py-2.5 flex items-center gap-3">
              <User className="w-4.5 h-4.5 text-white/90 shrink-0" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
              />
            </div>

            <div className="royal-input rounded-full px-4 py-2.5 flex items-center gap-3">
              <Mail className="w-4.5 h-4.5 text-white/90 shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
              />
            </div>

            <div className="royal-input rounded-full px-4 py-2.5 flex items-center gap-3">
              <Lock className="w-4.5 h-4.5 text-white/90 shrink-0" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="text-indigo-200 hover:text-white"
              >
                {showPass ? <Eye className="w-4.5 h-4.5" /> : <EyeOff className="w-4.5 h-4.5" />}
              </button>
            </div>

            <div className="royal-input rounded-full px-4 py-2.5 flex items-center gap-3">
              <Lock className="w-4.5 h-4.5 text-white/90 shrink-0" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                className="bg-transparent w-full text-sm text-white placeholder:text-indigo-200/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="text-indigo-200 hover:text-white"
              >
                {showConfirm ? <Eye className="w-4.5 h-4.5" /> : <EyeOff className="w-4.5 h-4.5" />}
              </button>
            </div>

            {error && (
              <p className="text-xs text-rose-300 bg-rose-950/60 border border-rose-400/40 rounded-xl px-3 py-2 text-center font-medium">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={() => setAgreed((a) => !a)}
              className="flex items-start gap-2.5 px-1 pt-1 text-left text-xs text-white/90"
            >
              <span
                className={`w-5 h-5 mt-0.5 rounded-md shrink-0 flex items-center justify-center border transition ${
                  agreed
                    ? 'bg-blue-500 border-blue-300 text-white'
                    : 'bg-indigo-950/80 border-indigo-400/60'
                }`}
              >
                {agreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
              <span className="leading-snug">
                I agree to the{' '}
                <span className="text-amber-400 underline">Terms &amp; Conditions</span> and{' '}
                <span className="text-amber-400 underline">Privacy Policy</span>
              </span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UserPlus className="w-5 h-5 stroke-[2.5]" />}
              <span>{loading ? 'Creating Account...' : 'Register'}</span>
            </button>
          </form>
        )}

        <p className="text-sm text-white/90 mt-3.5">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            className="text-amber-400 font-bold underline underline-offset-2 hover:text-amber-300"
          >
            Login Now
          </button>
        </p>
      </div>

      <BottomBoardDecor showFourPawns />
    </div>
  );
}
