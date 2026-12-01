import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Copy,
  Check,
  Download,
  Share2,
  X,
  ExternalLink,
  Smartphone,
  Printer,
} from 'lucide-react';
import { STORE_INFO } from '../data/products';
import { WhatsAppLogo } from './WhatsAppLogo';

export function getDefaultCustomerShareUrl(): string {
  if (typeof window !== 'undefined') {
    const { origin, hostname } = window.location;
    // Never share the internal development host with customers — always map to the Shared App URL
    if (hostname.includes('ais-dev-')) {
      return origin.replace('ais-dev-', 'ais-pre-');
    }
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return origin;
    }
  }
  return STORE_INFO.customerAppUrl;
}

interface ShareStoreQRPanelProps {
  compact?: boolean;
}

export const ShareStoreQRPanel: React.FC<ShareStoreQRPanelProps> = ({ compact = false }) => {
  const shareUrl = STORE_INFO.customerAppUrl || getDefaultCustomerShareUrl();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#09090B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('Failed to generate QR code:', err);
      });

    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for restricted clipboard contexts
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    const message = encodeURIComponent(
      `Assalam-o-Alaikum! Shop the Blessed Friday 30% OFF Boys, Girls, Jackets & Hand Made Jewelry Collection at *Future Kids Jhelum* (Soldier Arcade, Civil Lines Opposite Church).\n\nOpen our official Customer App & Catalog here:\n${shareUrl}\n\nSame-Day Delivery in Jhelum · Cash on Delivery Available · WhatsApp: ${STORE_INFO.phoneDisplay} / ${STORE_INFO.secondaryPhoneDisplay}`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Future Kids — Jhelum Kids Clothing Store',
          text: 'Shop Blessed Friday 30% OFF Boys, Girls & Hand Made Jewelry at Future Kids Soldier Arcade Jhelum:',
          url: shareUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadQrOnly = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'future-kids-jhelum-qr-code.png';
    link.click();
  };

  const handleDownloadPoster = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1220;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream background
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top dark brand header
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, canvas.width, 220);

    // Gold accent line
    ctx.fillStyle = '#E09F3E';
    ctx.fillRect(0, 220, canvas.width, 8);

    // Brand Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FUTURE KIDS', canvas.width / 2, 105);

    ctx.fillStyle = '#E09F3E';
    ctx.font = '600 24px sans-serif';
    ctx.fillText('SOLDIER ARCADE · CIVIL LINES · JHELUM', canvas.width / 2, 155);

    ctx.fillStyle = '#D4D4D8';
    ctx.font = '500 20px sans-serif';
    ctx.fillText('Official Online Catalog & Customer Shopping App', canvas.width / 2, 195);

    // Scan Instruction
    ctx.fillStyle = '#0F4C5C';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('SCAN TO SHOP NEW ARRIVALS', canvas.width / 2, 300);

    ctx.fillStyle = '#52525B';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('Point your phone camera here for Blessed Friday 30% OFF Storewide', canvas.width / 2, 342);

    // White QR card
    const cardX = 165;
    const cardY = 385;
    const cardSize = 570;
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E4E2DD';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardSize, cardSize, 28);
    ctx.fill();
    ctx.stroke();

    // Draw QR image inside card
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, cardX + 35, cardY + 35, cardSize - 70, cardSize - 70);

      // Footer details
      ctx.fillStyle = '#09090B';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`WhatsApp & Order Desk: ${STORE_INFO.phoneDisplay} | ${STORE_INFO.secondaryPhoneDisplay}`, canvas.width / 2, 1025);

      ctx.fillStyle = '#52525B';
      ctx.font = '500 20px sans-serif';
      ctx.fillText('Same-Day Jhelum Delivery · Cash on Delivery · Ages 1–14 Years', canvas.width / 2, 1068);

      ctx.fillStyle = '#71717A';
      ctx.font = '400 16px monospace';
      ctx.fillText(shareUrl, canvas.width / 2, 1130);

      const posterUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = posterUrl;
      link.download = 'future-kids-jhelum-store-qr-poster.png';
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  return (
    <div className={`space-y-5 ${compact ? '' : 'max-w-2xl mx-auto'}`}>
      {/* Customer Link Box */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E4E2DD] shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900">
                Customer App Link (Share with Customers)
              </h3>
              <p className="text-[11px] text-zinc-500">
                Send this link on WhatsApp, TikTok bio, Instagram bio, or Facebook
              </p>
            </div>
          </div>
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#0F4C5C] hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Open</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            onClick={(e) => (e.target as HTMLInputElement).select()}
            className="flex-1 px-3 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E4E2DD] text-xs font-mono-tabular text-zinc-800 select-all focus:outline-none"
          />
          <button
            type="button"
            onClick={handleCopyLink}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-black hover:bg-zinc-800 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Share Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex-1 min-w-[160px] min-h-[42px] px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <WhatsAppLogo className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3e4b] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share App</span>
          </button>
        </div>
      </div>

      {/* Scannable QR Code Card */}
      <div className="bg-white rounded-2xl p-5 border border-[#E4E2DD] shadow-sm flex flex-col sm:flex-row items-center gap-5">
        <div className="p-3 rounded-2xl bg-white border-2 border-zinc-900 shadow-sm shrink-0">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Future Kids Jhelum Customer App QR Code"
              className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
            />
          ) : (
            <div className="w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center bg-zinc-100 rounded-xl text-zinc-400">
              <QrCode className="w-10 h-10 animate-pulse" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-3 text-center sm:text-left">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-black text-[#E09F3E] text-[10px] font-bold uppercase tracking-wider">
              Store Counter & Flyer QR
            </span>
            <h4 className="text-base font-display font-bold text-zinc-900 mt-1.5">
              Future Kids Jhelum QR Code
            </h4>
            <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
              Customers can scan this QR code with any phone camera to open your store catalog, see Blessed Friday 30% OFF prices, and order directly on WhatsApp.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadPoster}
              disabled={!qrDataUrl}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-black hover:bg-zinc-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#E09F3E]" />
              <span>Download Shop Poster (PNG)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadQrOnly}
              disabled={!qrDataUrl}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-[#E4E2DD] bg-[#FAF9F6] hover:bg-zinc-100 disabled:opacity-50 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#0F4C5C]" />
              <span>Download QR Only</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ShareStoreQRModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareStoreQRModal: React.FC<ShareStoreQRModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-t-3xl sm:rounded-2xl bg-[#FAF9F6] border border-[#E4E2DD] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-black text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/10 text-[#E09F3E] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-display font-bold text-white">
                Share Customer Link & QR Code
              </h2>
              <p className="text-[11px] text-zinc-300">
                Future Kids · Soldier Arcade, Civil Lines, Jhelum
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Share & QR Code modal"
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto">
          <ShareStoreQRPanel compact />
        </div>
      </div>
    </div>
  );
};
