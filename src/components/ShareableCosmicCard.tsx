import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Share2, Sparkles, X } from 'lucide-react';
import { AppLanguage, toNepaliDigits, useLanguage } from '../i18n/i18n';

export interface ShareCardPayload {
  mode: 'DAILY_VIBE' | 'LOVE_MATCH';
  title: string;
  subtitle: string;
  scoreLabel: string;
  scoreValue: number;
  headline: string;
  pills: string[];
  highlightLabel: string;
  highlightValue: string;
  footerTag: string;
  fileNameBase: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines;
}

export async function renderShareCardPngDataUrl(
  payload: ShareCardPayload,
  lang: AppLanguage
): Promise<string> {
  if (typeof document === 'undefined') return '';
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // continue with available fonts
    }
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const fontStack =
    lang === 'ne'
      ? '"Noto Sans Devanagari", "Wix Madefor Display", sans-serif'
      : '"Wix Madefor Display", "Inter", system-ui, sans-serif';

  // 1. Deep Obsidian Sky Background
  ctx.fillStyle = '#0C0B0C';
  ctx.fillRect(0, 0, W, H);

  // 2. Superconscious Violet-Orchid Nebula Glows
  const topGlow = ctx.createRadialGradient(W * 0.5, H * 0.16, 40, W * 0.5, H * 0.16, 640);
  topGlow.addColorStop(0, 'rgba(123, 92, 224, 0.52)');
  topGlow.addColorStop(0.55, 'rgba(71, 0, 214, 0.22)');
  topGlow.addColorStop(1, 'rgba(12, 11, 12, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  const bottomGlow = ctx.createRadialGradient(W * 0.78, H * 0.85, 20, W * 0.78, H * 0.85, 480);
  bottomGlow.addColorStop(
    0,
    payload.mode === 'LOVE_MATCH' ? 'rgba(236, 72, 153, 0.34)' : 'rgba(237, 197, 252, 0.22)'
  );
  bottomGlow.addColorStop(1, 'rgba(12, 11, 12, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, W, H);

  // 3. Subtle Starfield Dots
  for (let i = 0; i < 64; i++) {
    const sx = ((i * 197 + 73) % (W - 60)) + 30;
    const sy = ((i * 311 + 41) % (H - 60)) + 30;
    const sr = i % 5 === 0 ? 2.2 : 1.2;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(237, 197, 252, 0.45)' : 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Outer Glass Card Frame with Iridescent Border
  const pad = 68;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 48);
  ctx.fillStyle = 'rgba(20, 16, 32, 0.74)';
  ctx.fill();
  const borderGrad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
  borderGrad.addColorStop(0, 'rgba(237, 197, 252, 0.55)');
  borderGrad.addColorStop(0.5, 'rgba(151, 128, 255, 0.35)');
  borderGrad.addColorStop(1, payload.mode === 'LOVE_MATCH' ? 'rgba(236, 72, 153, 0.55)' : 'rgba(231, 56, 37, 0.45)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 3;
  ctx.stroke();

  // 5. Header Brand + Seed of Life Emblem
  const cx = W / 2;
  ctx.save();
  ctx.translate(cx, 152);
  ctx.strokeStyle = 'rgba(237, 197, 252, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 6; a++) {
    const rad = (a * 60 * Math.PI) / 180;
    ctx.beginPath();
    ctx.arc(Math.cos(rad) * 14, Math.sin(rad) * 14, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#EDC5FC';
  ctx.font = `600 26px ${fontStack}`;
  ctx.fillText('OCEANOLOGY', cx, 224);

  // Title & Subtitle
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 54px ${fontStack}`;
  ctx.fillText(payload.title, cx, 304);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = `500 28px ${fontStack}`;
  ctx.fillText(payload.subtitle, cx, 354);

  // 6. Luminous Score Ring
  const ringY = 550;
  const ringGlow = ctx.createRadialGradient(cx, ringY, 40, cx, ringY, 175);
  ringGlow.addColorStop(
    0,
    payload.mode === 'LOVE_MATCH' ? 'rgba(236, 72, 153, 0.42)' : 'rgba(151, 128, 255, 0.45)'
  );
  ringGlow.addColorStop(1, 'rgba(12, 11, 12, 0)');
  ctx.fillStyle = ringGlow;
  ctx.beginPath();
  ctx.arc(cx, ringY, 175, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, ringY, 134, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(14, 11, 24, 0.92)';
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = payload.mode === 'LOVE_MATCH' ? '#F472B6' : '#C4B5FD';
  ctx.stroke();

  const scoreStr = `${lang === 'ne' ? toNepaliDigits(payload.scoreValue) : payload.scoreValue}%`;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 84px ${fontStack}`;
  ctx.fillText(scoreStr, cx, ringY + 18);

  ctx.fillStyle = '#EDC5FC';
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText(payload.scoreLabel, cx, ringY + 62);

  // 7. Punchy Relatable Headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 38px ${fontStack}`;
  const headlineLines = wrapCanvasText(ctx, `“${payload.headline}”`, W - 240, 3);
  let hy = 768;
  for (const line of headlineLines) {
    ctx.fillText(line, cx, hy);
    hy += 52;
  }

  // 8. 3 Identity Pills
  const pills = payload.pills.slice(0, 3);
  const pillY = 955;
  const pillGap = 18;
  const pillW = (W - pad * 2 - 96 - pillGap * (pills.length - 1)) / Math.max(1, pills.length);
  pills.forEach((pText, idx) => {
    const px = pad + 48 + idx * (pillW + pillGap);
    drawRoundedRect(ctx, px, pillY, pillW, 74, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(221, 181, 252, 0.35)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 24px ${fontStack}`;
    ctx.fillText(pText, px + pillW / 2, pillY + 46);
  });

  // 9. Bottom Highlight Strip (Best City / Best Window)
  drawRoundedRect(ctx, pad + 48, 1068, W - pad * 2 - 96, 114, 26);
  ctx.fillStyle = 'rgba(151, 128, 255, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(151, 128, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#EDC5FC';
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText(payload.highlightLabel, cx, 1110);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 30px ${fontStack}`;
  ctx.fillText(payload.highlightValue, cx, 1154);

  // 10. Footer Watermark
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.font = `500 23px ${fontStack}`;
  ctx.fillText(payload.footerTag, cx, 1244);

  return canvas.toDataURL('image/png');
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  payload: ShareCardPayload;
}

export const ShareableCosmicCardModal: React.FC<ModalProps> = ({ open, onClose, payload }) => {
  const { lang, t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const fmtScore = lang === 'ne' ? toNepaliDigits(payload.scoreValue) : String(payload.scoreValue);
  const shareText =
    lang === 'ne'
      ? `${payload.title} (${fmtScore}% • ${payload.scoreLabel}) — “${payload.headline}” ✨ ${payload.highlightLabel}: ${payload.highlightValue} • oceanology.vercel.app`
      : `${payload.title} (${payload.scoreValue}% • ${payload.scoreLabel}) — “${payload.headline}” ✨ ${payload.highlightLabel}: ${payload.highlightValue} • oceanology.vercel.app`;

  const handleDownloadPng = async () => {
    setBusy(true);
    try {
      const dataUrl = await renderShareCardPngDataUrl(payload, lang);
      if (!dataUrl) return;
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${payload.fileNameBase}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setBusy(false);
    }
  };

  const handleCopyOrShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: payload.title,
          text: shareText,
          url: 'https://oceanology.vercel.app',
        });
        return;
      } catch {
        // user dismissed or unsupported, fall through to clipboard
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('Share Cosmic Card', 'कस्मिक कार्ड सेयर गर्नुहोस्')}
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] max-h-[92vh] overflow-y-auto rounded-3xl bg-[#110D1B] border border-[#DDB5FC]/35 p-4 sm:p-5 space-y-3.5 shadow-[0_32px_90px_rgba(0,0,0,0.85)] text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#EDC5FC]">
            <Sparkles className="w-4 h-4" />
            <span>{t('Share Your Cosmic Card', 'आफ्नो कस्मिक कार्ड सेयर गर्नुहोस्')}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close share modal', 'बन्द गर्नुहोस्')}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Story-Ratio Preview Card */}
        <div className="rounded-2xl p-5 bg-gradient-to-b from-[#23144A] via-[#130E22] to-[#0C0B0C] border border-[#DDB5FC]/40 text-center space-y-4 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-52 h-52 rounded-full bg-[#7B5CE0]/35 blur-2xl" />
          <div className="relative z-10 space-y-1">
            <div className="text-[11px] font-semibold tracking-[0.18em] text-[#EDC5FC] uppercase">
              OCEANOLOGY
            </div>
            <div className="font-scDisplay text-2xl font-bold text-white">{payload.title}</div>
            <div className="text-xs text-white/70">{payload.subtitle}</div>
          </div>

          <div className="relative z-10 mx-auto w-28 h-28 rounded-full border-2 border-[#C4B5FD] bg-[#0D0A18]/90 shadow-[0_0_32px_rgba(151,128,255,0.45)] flex flex-col items-center justify-center">
            <div className="font-scDisplay text-3xl font-bold text-white tabular-nums leading-none">
              {fmtScore}%
            </div>
            <div className="text-[10.5px] font-semibold text-[#EDC5FC] mt-1">
              {payload.scoreLabel}
            </div>
          </div>

          <p className="relative z-10 text-sm font-medium text-white leading-relaxed px-2">
            “{payload.headline}”
          </p>

          <div className="relative z-10 flex flex-wrap justify-center gap-1.5">
            {payload.pills.slice(0, 3).map((pill) => (
              <span
                key={pill}
                className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[11px] font-semibold text-white/90"
              >
                {pill}
              </span>
            ))}
          </div>

          <div className="relative z-10 rounded-xl bg-[#9780FF]/15 border border-[#9780FF]/35 px-3 py-2.5">
            <div className="text-[10.5px] font-semibold text-[#EDC5FC]">
              {payload.highlightLabel}
            </div>
            <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
              {payload.highlightValue}
            </div>
          </div>

          <div className="relative z-10 text-[10px] text-white/50">{payload.footerTag}</div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadPng}
            className="sc-btn-white text-xs sm:text-sm py-2.5 px-3 disabled:opacity-60"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>
              {busy
                ? t('Saving…', 'बन्दैछ…')
                : t('Save Story PNG', 'PNG कार्ड सेभ')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyOrShare}
            className="sc-btn-glass text-xs sm:text-sm py-2.5 px-3"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Share2 className="w-4 h-4 text-[#EDC5FC] shrink-0" />
            )}
            <span>
              {copied
                ? t('Copied!', 'कपी भयो!')
                : t('Share / Copy', 'सेयर / कपी')}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={async () => {
            if (typeof navigator !== 'undefined' && navigator.clipboard) {
              await navigator.clipboard.writeText(shareText);
              setCopied(true);
              setTimeout(() => setCopied(false), 2400);
            }
          }}
          className="w-full text-[11px] text-white/60 hover:text-white inline-flex items-center justify-center gap-1.5 py-1 transition"
        >
          <Copy className="w-3 h-3" />
          <span>{t('Copy text caption for Instagram / WhatsApp', 'इन्स्टाग्राम / ह्वाट्सएप क्याप्सन कपी गर्नुहोस्')}</span>
        </button>
      </div>
    </div>,
    document.body
  );
};
