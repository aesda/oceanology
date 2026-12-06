import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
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

  // 1. Editorial Matte Obsidian Paper Background (Zero Neon Purple Slop)
  ctx.fillStyle = '#0F0F12';
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle Warm Champagne Top Light
  const topGlow = ctx.createRadialGradient(W * 0.5, H * 0.14, 30, W * 0.5, H * 0.14, 560);
  topGlow.addColorStop(0, 'rgba(223, 193, 145, 0.13)');
  topGlow.addColorStop(1, 'rgba(15, 15, 18, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  // 4. Outer Printed Almanac Double-Hairline Frame
  const pad = 64;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 24);
  ctx.fillStyle = '#151519';
  ctx.fill();
  ctx.strokeStyle = 'rgba(223, 193, 145, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawRoundedRect(ctx, pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2, 16);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 5. Header Brand + Fine Astronomical Emblem
  const cx = W / 2;
  ctx.save();
  ctx.translate(cx, 152);
  ctx.strokeStyle = 'rgba(223, 193, 145, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 6; a++) {
    const rad = (a * 60 * Math.PI) / 180;
    ctx.beginPath();
    ctx.arc(Math.cos(rad) * 13, Math.sin(rad) * 13, 13, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#DFC191';
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText('OCEANOLOGY ALMANAC', cx, 224);

  // Title & Subtitle
  ctx.fillStyle = '#F4F1EA';
  ctx.font = `600 52px ${fontStack}`;
  ctx.fillText(payload.title, cx, 304);

  ctx.fillStyle = '#B8B2A7';
  ctx.font = `400 26px ${fontStack}`;
  ctx.fillText(payload.subtitle, cx, 354);

  // 6. Clean Engraved Score Ring (Zero Neon Blur)
  const ringY = 548;
  ctx.beginPath();
  ctx.arc(cx, ringY, 134, 0, Math.PI * 2);
  ctx.fillStyle = '#111114';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = payload.mode === 'LOVE_MATCH' ? '#E5808E' : '#DFC191';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, ringY, 120, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.stroke();

  const scoreStr = `${lang === 'ne' ? toNepaliDigits(payload.scoreValue) : payload.scoreValue}%`;
  ctx.fillStyle = '#F4F1EA';
  ctx.font = `600 80px ${fontStack}`;
  ctx.fillText(scoreStr, cx, ringY + 18);

  ctx.fillStyle = '#DFC191';
  ctx.font = `500 23px ${fontStack}`;
  ctx.fillText(payload.scoreLabel, cx, ringY + 62);

  // 7. Clean Editorial Headline
  ctx.fillStyle = '#F4F1EA';
  ctx.font = `500 36px ${fontStack}`;
  const headlineLines = wrapCanvasText(ctx, `“${payload.headline}”`, W - 240, 3);
  let hy = 768;
  for (const line of headlineLines) {
    ctx.fillText(line, cx, hy);
    hy += 50;
  }

  // 8. 3 Identity Pills
  const pills = payload.pills.slice(0, 3);
  const pillY = 955;
  const pillGap = 18;
  const pillW = (W - pad * 2 - 96 - pillGap * (pills.length - 1)) / Math.max(1, pills.length);
  pills.forEach((pText, idx) => {
    const px = pad + 48 + idx * (pillW + pillGap);
    drawRoundedRect(ctx, px, pillY, pillW, 70, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#F4F1EA';
    ctx.font = `500 23px ${fontStack}`;
    ctx.fillText(pText, px + pillW / 2, pillY + 44);
  });

  // 9. Bottom Highlight Strip
  drawRoundedRect(ctx, pad + 48, 1066, W - pad * 2 - 96, 110, 14);
  ctx.fillStyle = 'rgba(223, 193, 145, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(223, 193, 145, 0.30)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#DFC191';
  ctx.font = `600 21px ${fontStack}`;
  ctx.fillText(payload.highlightLabel, cx, 1108);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = `600 28px ${fontStack}`;
  ctx.fillText(payload.highlightValue, cx, 1150);

  // 10. Footer Watermark
  ctx.fillStyle = '#8E8980';
  ctx.font = `500 22px ${fontStack}`;
  ctx.fillText(payload.footerTag, cx, 1242);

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
        className="w-full max-w-[420px] max-h-[92vh] overflow-y-auto rounded-2xl bg-[#141417] border border-white/15 p-4 sm:p-5 space-y-3.5 shadow-2xl text-[#F4F1EA] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#DFC191]">
            <Share2 className="w-4 h-4" />
            <span>{t('Share Card', 'कार्ड सेयर गर्नुहोस्')}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close share modal', 'बन्द गर्नुहोस्')}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Editorial Almanac Preview Card */}
        <div className="rounded-xl p-5 bg-[#101013] border border-[#DFC191]/30 text-center space-y-4">
          <div className="space-y-1">
            <div className="text-[10.5px] font-semibold tracking-[0.2em] text-[#DFC191] uppercase">
              OCEANOLOGY
            </div>
            <div className="font-scSerif text-2xl font-normal text-[#F4F1EA]">{payload.title}</div>
            <div className="text-xs text-[#A39E95]">{payload.subtitle}</div>
          </div>

          <div className="mx-auto w-28 h-28 rounded-full border border-[#DFC191]/70 bg-[#151519] flex flex-col items-center justify-center">
            <div className="font-scSerif text-3xl font-semibold text-[#F4F1EA] tabular-nums leading-none">
              {fmtScore}%
            </div>
            <div className="text-[10.5px] font-medium text-[#DFC191] mt-1">
              {payload.scoreLabel}
            </div>
          </div>

          <p className="text-sm font-normal text-[#F4F1EA] leading-relaxed px-2">
            “{payload.headline}”
          </p>

          <div className="flex flex-wrap justify-center gap-1.5">
            {payload.pills.slice(0, 3).map((pill) => (
              <span
                key={pill}
                className="px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 text-[11px] font-medium text-[#E5E0D6]"
              >
                {pill}
              </span>
            ))}
          </div>

          <div className="rounded-lg bg-[#DFC191]/[0.08] border border-[#DFC191]/25 px-3 py-2.5">
            <div className="text-[10.5px] font-medium text-[#DFC191]">
              {payload.highlightLabel}
            </div>
            <div className="text-xs sm:text-sm font-semibold text-[#F4F1EA] mt-0.5">
              {payload.highlightValue}
            </div>
          </div>

          <div className="text-[10px] text-[#8E8980]">{payload.footerTag}</div>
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
