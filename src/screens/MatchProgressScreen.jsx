import React, { useRef, useState } from 'react';
import { Check, Clock, UploadCloud, Loader2 } from 'lucide-react';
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

export function MatchProgressScreen({ matchId = '#10245', onBack, onUploadScreenshot }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const processUpload = async (fileOrBlob) => {
    setUploading(true);
    setUploadError('');
    try {
      const { url } = await uploadToCloudinary(fileOrBlob);
      onUploadScreenshot(url);
    } catch (err) {
      setUploadError('Cloudinary upload failed, using local preview.');
      const fallbackUrl =
        fileOrBlob instanceof File ? URL.createObjectURL(fileOrBlob) : '';
      onUploadScreenshot(fallbackUrl);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processUpload(file);
  };

  const handleQuickUpload = async () => {
    const blob = await createDemoScreenshotBlob(matchId);
    if (blob) {
      await processUpload(blob);
    } else {
      onUploadScreenshot('');
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between animate-screen-enter">
      <div className="px-4 pb-3 space-y-3.5">
        <ScreenHeader title="Match in" accentWord="Progress" onBack={onBack} />

        {/* Trophy + Ribbon */}
        <div className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <span className="text-amber-300 text-2xl">🌿</span>
            <GoldTrophy3D className="w-16 h-16 animate-pulse-glow" />
            <span className="text-amber-300 text-2xl -scale-x-100">🌿</span>
          </div>

          <div className="-mt-2 px-7 py-1.5 rounded-xl bg-gradient-to-b from-violet-500 via-purple-600 to-indigo-800 border border-amber-300/75 shadow-lg">
            <p className="font-display text-base font-extrabold text-white leading-tight">
              Waiting for
            </p>
            <p className="font-display text-lg font-extrabold text-amber-300 leading-tight">
              Screenshot
            </p>
          </div>

          <p className="text-xs text-indigo-100/90 mt-2.5 max-w-[290px] leading-relaxed">
            The match seems to be completed! Please upload the result screenshot to verify the winner.
          </p>
        </div>

        {/* 4-Step Checklist */}
        <div className="glass-card-gold rounded-2xl p-4 space-y-2.5 text-sm">
          <div className="flex items-center gap-3 pb-2 border-b border-indigo-400/20">
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Challenge Created</span>
          </div>

          <div className="flex items-center gap-3 pb-2 border-b border-indigo-400/20">
            <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 text-white stroke-[3]" />
            </span>
            <span className="text-white font-medium">Game Played (External Ludo App)</span>
          </div>

          <div className="flex items-center gap-3 pb-2 border-b border-indigo-400/20">
            <span className="w-6 h-6 rounded-full border-2 border-amber-400 bg-amber-400/15 flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <span className="text-amber-300 font-bold">Waiting for Screenshot Upload</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full border border-indigo-300/50 bg-indigo-900/60 shrink-0" />
            <span className="text-indigo-200/80 font-medium">Result Verification</span>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {uploadError && (
          <p className="text-xs text-amber-300 text-center">{uploadError}</p>
        )}

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="gold-btn btn-shimmer w-full rounded-full py-3.5 font-display text-lg font-bold flex items-center justify-center gap-2.5 disabled:opacity-75"
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <UploadCloud className="w-6 h-6 stroke-[2.4]" />
          )}
          <span>{uploading ? 'Uploading to Cloudinary...' : 'Upload Screenshot'}</span>
        </button>

        <button
          type="button"
          disabled={uploading}
          onClick={handleQuickUpload}
          className="w-full text-center text-xs text-amber-300 underline font-medium"
        >
          Or capture &amp; upload sample win screenshot
        </button>
      </div>

      <BottomBoardDecor showFourPawns={false} />
    </div>
  );
}
