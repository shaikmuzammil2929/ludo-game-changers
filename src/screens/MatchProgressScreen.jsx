import React, { useRef, useState } from 'react';
import {
  Check,
  Clock,
  UploadCloud,
  Loader2,
  Trophy,
  Frown,
  XCircle,
  Send,
  Gamepad2,
} from 'lucide-react';
import { BottomBoardDecor, GoldTrophy3D, ScreenHeader } from '../components/LudoDecor';
import { uploadToCloudinary } from '../lib/cloudinary';

function createDemoScreenshotBlob(matchId) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 480, 300);
    grad.addColorStop(0, '#0b1875');
    grad.addColorStop(1, '#1e1068');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 480, 300);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 452, 272);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LUDO GAME CHANGERS', 240, 88);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText('YOU WON!', 240, 162);

    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Verified Match ${matchId}`, 240, 220);

    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export function MatchProgressScreen({ matchId = '#LC1028', onBack, onSubmitResult }) {
  const fileRef = useRef(null);
  const [outcome, setOutcome] = useState('won'); // 'won' | 'lost' | 'cancel'
  const [reason, setReason] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Screenshot must be under 5 MB.');
      return;
    }
    setError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (useDemoBlob = false) => {
    setError('');

    if (outcome === 'cancel' && !reason.trim()) {
      setError('Please enter a reason to cancel the game.');
      return;
    }
    if (outcome !== 'cancel' && !selectedFile && !useDemoBlob) {
      setError('Please tap to upload a match screenshot.');
      return;
    }

    setUploading(true);
    try {
      let uploadedUrl = '';
      if (selectedFile) {
        const res = await uploadToCloudinary(selectedFile);
        uploadedUrl = res.url;
      } else if (useDemoBlob) {
        const blob = await createDemoScreenshotBlob(matchId);
        if (blob) {
          const res = await uploadToCloudinary(blob);
          uploadedUrl = res.url;
        }
      }

      await onSubmitResult({
        outcome,
        reason: reason.trim(),
        screenshotUrl: uploadedUrl,
      });
    } catch (err) {
      setError(err?.message || 'Failed to submit result. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3">
        <ScreenHeader title="Match in" accentWord="Progress" onBack={onBack} />

        {/* Trophy + Ribbon */}
        <div className="flex flex-col items-center text-center -mt-1">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <GoldTrophy3D className="w-14 h-14 animate-pulse-glow" />
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <div className="-mt-2 px-6 py-1 rounded-xl bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-800 border border-amber-300/75 shadow-lg">
            <p className="font-display text-sm font-extrabold text-white leading-tight">
              Waiting for
            </p>
            <p className="font-display text-base font-extrabold text-amber-300 leading-tight">
              Screenshot
            </p>
          </div>

          <p className="text-[11px] text-indigo-100/90 mt-2 max-w-[290px] leading-relaxed">
            The match seems to be completed! Please update the result with proof to verify the winner.
          </p>
        </div>

        {/* 4-Step Checklist */}
        <div className="glass-card-gold rounded-2xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-2.5 pb-1.5 border-b border-indigo-400/20">
            <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Challenge Created</span>
          </div>

          <div className="flex items-center gap-2.5 pb-1.5 border-b border-indigo-400/20">
            <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Game Played (External Ludo App)</span>
          </div>

          <div className="flex items-center gap-2.5 pb-1.5 border-b border-indigo-400/20">
            <span className="w-5 h-5 rounded-full border-2 border-amber-400 bg-amber-400/15 flex items-center justify-center shrink-0">
              <Clock className="w-3 h-3 text-amber-400" />
            </span>
            <span className="text-amber-300 font-bold">Waiting for Result</span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full border border-indigo-300/50 bg-indigo-900/60 shrink-0" />
            <span className="text-indigo-200/80 font-medium">Result Verification</span>
          </div>
        </div>

        {/* Update Match Result Card (image copy 42.png) */}
        <div className="glass-card-gold rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Gamepad2 className="w-4.5 h-4.5 text-amber-400" />
            <h3 className="font-display text-sm font-bold text-amber-300">
              Update Match Result
            </h3>
          </div>

          {/* Outcome 3 Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setOutcome('won')}
              className={`relative py-2.5 px-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                outcome === 'won'
                  ? 'bg-emerald-950/90 border-emerald-400 text-white shadow-[0_0_14px_rgba(52,211,153,0.4)]'
                  : 'bg-indigo-950/70 border-indigo-400/30 text-indigo-200'
              }`}
            >
              {outcome === 'won' && (
                <span className="absolute -top-1.5 -right-1 w-4.5 h-4.5 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>I Won</span>
            </button>

            <button
              type="button"
              onClick={() => setOutcome('lost')}
              className={`relative py-2.5 px-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                outcome === 'lost'
                  ? 'bg-rose-950/90 border-rose-400 text-white shadow-[0_0_14px_rgba(244,63,94,0.4)]'
                  : 'bg-indigo-950/70 border-rose-400/35 text-rose-200'
              }`}
            >
              {outcome === 'lost' && (
                <span className="absolute -top-1.5 -right-1 w-4.5 h-4.5 rounded-full bg-rose-400 text-slate-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <Frown className="w-5 h-5 text-rose-400" />
              <span>I Lost</span>
            </button>

            <button
              type="button"
              onClick={() => setOutcome('cancel')}
              className={`relative py-2.5 px-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                outcome === 'cancel'
                  ? 'bg-amber-950/90 border-amber-400 text-white shadow-[0_0_14px_rgba(251,191,36,0.35)]'
                  : 'bg-indigo-950/70 border-indigo-400/30 text-indigo-100'
              }`}
            >
              {outcome === 'cancel' && (
                <span className="absolute -top-1.5 -right-1 w-4.5 h-4.5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <XCircle className="w-5 h-5 text-white" />
              <span>Cancel Game</span>
            </button>
          </div>

          {/* Reason — shown ONLY when Cancel Game is selected */}
          {outcome === 'cancel' && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-white">
                Reason <span className="text-amber-300">(Required)</span>
              </label>
              <textarea
                rows={2}
                maxLength={200}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter reason (e.g., opponent not joined, net issue, app error, etc.)"
                className="royal-input w-full rounded-xl px-3 py-2 text-xs text-white placeholder:text-indigo-200/60 focus:outline-none resize-none"
              />
              <p className="text-right text-[10px] text-indigo-200/80">{reason.length}/200</p>
            </div>
          )}

          {/* Upload Screenshot Dropzone */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-white">
              Upload Screenshot{' '}
              <span className="text-amber-300">
                ({outcome === 'cancel' ? 'Optional' : 'Required'})
              </span>
            </label>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full rounded-xl border border-dashed border-indigo-300/60 bg-indigo-950/55 p-3 flex flex-col items-center justify-center gap-1 hover:border-amber-400 transition"
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Selected screenshot"
                  className="max-h-24 rounded-lg object-contain"
                />
              ) : (
                <>
                  <UploadCloud className="w-6 h-6 text-indigo-200" />
                  <span className="text-xs font-semibold text-white">
                    Tap to Upload Screenshot
                  </span>
                  <span className="text-[10px] text-indigo-200/75">JPG, PNG • Max 5 MB</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <p className="text-xs text-rose-300 text-center font-semibold">{error}</p>
          )}

          <button
            type="button"
            disabled={uploading}
            onClick={() => handleSubmit(false)}
            className="gold-btn btn-shimmer w-full rounded-full py-3 font-display text-base font-bold flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-4.5 h-4.5" />
            )}
            <span>{uploading ? 'Submitting Result...' : 'Submit Result'}</span>
          </button>
        </div>

        <button
          type="button"
          disabled={uploading}
          onClick={() => handleSubmit(true)}
          className="w-full text-center text-xs text-amber-300 underline font-medium"
        >
          Or capture &amp; upload sample win screenshot
        </button>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
