import React from 'react';
import { Smartphone, Download, X, CheckCircle2, Share2 } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import { futureKidsAppIconImg } from '../data/embeddedImages';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-[#FAF9F6] border border-[#E4E2DD] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-zinc-300 rounded-full mx-auto mb-4 sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={futureKidsAppIconImg}
              alt="Future Kids App Icon"
              className="w-14 h-14 rounded-xl bg-black object-cover shrink-0 border border-zinc-800 shadow-md"
            />
            <div>
              <h3 className="text-lg font-semibold text-zinc-900">
                Future Kids Android App
              </h3>
              <p className="text-xs text-zinc-500">
                Jhelum Official Store · Offline Catalog & Instant COD
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center text-zinc-400 hover:text-zinc-700 rounded-lg transition-colors"
            aria-label="Close install guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm text-zinc-600">
          {isInstalled ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Future Kids is already installed on your device home screen.</span>
            </div>
          ) : isInstallable ? (
            <div className="space-y-3">
              <p>
                Install the official Future Kids Jhelum app directly on your Android phone for one-tap access, offline browsing, and faster Cash on Delivery checkout.
              </p>
              <button
                onClick={async () => {
                  await install();
                  onClose();
                }}
                className="w-full min-h-[48px] rounded-xl bg-emerald-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-white" />
                Install Android App Now
              </button>
            </div>
          ) : isIOS ? (
            <div className="space-y-3 bg-white p-4 rounded-xl border border-[#E4E2DD]">
              <p className="font-medium text-zinc-900 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-[#0F4C5C]" />
                Install on iPhone / iPad:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-xs text-zinc-600">
                <li>Tap the <strong>Share</strong> icon in your Safari bottom bar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the top-right corner to launch Future Kids as a full-screen app.</li>
              </ol>
            </div>
          ) : (
            <div className="space-y-3 bg-white p-4 rounded-xl border border-[#E4E2DD]">
              <p className="font-medium text-zinc-900 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#0F4C5C]" />
                How to Install on Android Phone:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-xs text-zinc-600 leading-relaxed">
                <li>Open this store in <strong>Google Chrome</strong> on your Android phone.</li>
                <li>Tap the <strong>three-dot menu (⋮)</strong> in the top-right corner of Chrome.</li>
                <li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>The <strong>Future Kids</strong> icon will appear on your Android launcher with full offline support.</li>
              </ol>
            </div>
          )}

          <div className="pt-2 border-t border-[#E4E2DD] flex items-center justify-between text-xs text-zinc-500">
            <span>Size: ~1.8 MB (Lightweight PWA)</span>
            <span>·</span>
            <span>Works on Android 8.0+ & iOS</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          Got It
        </button>
      </div>
    </div>
  );
};

export const PWAInstallHeaderButton: React.FC<{ onOpenGuide: () => void }> = ({ onOpenGuide }) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      onOpenGuide();
    }
  };

  return (
    <button
      onClick={handleClick}
      className="min-h-[40px] px-2.5 sm:px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      title="Install Future Kids Android App"
    >
      <Smartphone className="w-3.5 h-3.5 text-white shrink-0" />
      <span className="sm:hidden">Install</span>
      <span className="hidden sm:inline">Install App</span>
    </button>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-700 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      <span>Offline Mode — Browsing Jhelum Store Catalog from device cache</span>
    </div>
  );
};
