import React, { useState } from 'react';
import {
  X,
  Download,
  Smartphone,
  Copy,
  Check,
  Terminal,
  ExternalLink,
  Share2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundFX } from '../utils/audio';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast: (msg: string) => void;
}

const CAPACITOR_COMMANDS = `npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync
npx cap open android`;

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isOpen,
  onClose,
  showToast,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [copiedKey, setCopiedKey] = useState<'url' | 'cmd' | null>(null);

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopy = async (text: string, key: 'url' | 'cmd', label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      soundFX.playHapticClick();
      setCopiedKey(key);
      showToast(`${label} copied`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast('Copy failed — select text manually');
    }
  };

  const handleInstallClick = async () => {
    soundFX.playHapticClick();
    const ok = await install();
    if (ok) {
      showToast('App installed to your device');
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-card w-full max-w-lg max-h-[88vh] overflow-y-auto p-5 sm:p-6 border border-white/25 text-slate-100"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Smartphone Sales Tracker icon"
                  className="w-12 h-12 rounded-2xl border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.3)] shrink-0"
                />
                <div>
                  <h2
                    id="install-modal-title"
                    className="text-lg font-bold font-display text-white"
                  >
                    Install App &amp; APK Guide
                  </h2>
                  <p className="text-xs text-slate-300">
                    Install directly on Android or package a signed <strong className="text-cyan-200 font-semibold">.apk</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.playHapticClick();
                  onClose();
                }}
                aria-label="Close install guide"
                className="p-2 rounded-xl liquid-glass hover:bg-white/15 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Direct One-Tap Install */}
              {isInstalled ? (
                <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-3.5 text-xs text-emerald-200 flex items-center gap-2.5">
                  <Check className="w-4 h-4 shrink-0 text-emerald-300" />
                  <span>Already running as an installed app on this device.</span>
                </div>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl liquid-glass-btn-primary text-white text-sm font-bold cursor-pointer active:scale-[0.98] transition-transform"
                >
                  <Download className="w-4 h-4" />
                  <span>Install App on This Device</span>
                </button>
              ) : isIOS ? (
                <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Share2 className="w-4 h-4 text-cyan-300" />
                    <span>Install on iPhone / iPad</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    1. Tap the <strong>Share</strong> icon in Safari.<br />
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-white/[0.06] border border-white/15 p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Smartphone className="w-4 h-4 text-cyan-300" />
                    <span>Install Directly on Android</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Open this app in <strong>Chrome on Android</strong>, tap the menu (⋮), then choose{' '}
                    <strong>Install app</strong> or <strong>Add to Home screen</strong>. It runs full-screen offline with its own launcher icon.
                  </p>
                </div>
              )}

              {/* Option 1: PWABuilder APK */}
              <div className="rounded-2xl bg-white/[0.05] border border-white/15 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Download className="w-4 h-4 text-cyan-300" />
                    <span>Option 1: Download Signed APK (No Coding)</span>
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The manifest, service worker, and Android icons are ready. Publish this app, copy its URL below, and package it into a downloadable Android <strong>.apk</strong> on PWABuilder:
                </p>
                {currentUrl && (
                  <div className="flex items-center gap-2 rounded-xl bg-slate-950/70 border border-white/15 px-3 py-2">
                    <code className="text-[11px] text-cyan-200 truncate flex-1 font-mono">
                      {currentUrl}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy(currentUrl, 'url', 'App URL')}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-1 cursor-pointer shrink-0"
                      aria-label="Copy app URL"
                    >
                      {copiedKey === 'url' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === 'url' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
                <a
                  href="https://www.pwabuilder.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                >
                  <span>Open PWABuilder.com</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Option 2: Capacitor Local APK */}
              <div className="rounded-2xl bg-white/[0.05] border border-white/15 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-purple-300" />
                    <span>Option 2: Build APK with Capacitor</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy(CAPACITOR_COMMANDS, 'cmd', 'Commands')}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium text-white flex items-center gap-1 cursor-pointer"
                    aria-label="Copy Capacitor commands"
                  >
                    {copiedKey === 'cmd' ? (
                      <Check className="w-3 h-3 text-emerald-300" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedKey === 'cmd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  A ready-to-use <code className="text-cyan-200 font-mono">capacitor.config.json</code> is included in the project. Run these commands locally, then build your APK in Android Studio (<strong>Build &rarr; Generate Signed Bundle / APK</strong>):
                </p>
                <pre className="rounded-xl bg-slate-950/80 border border-white/15 p-3 text-[11px] text-cyan-100 font-mono overflow-x-auto leading-relaxed">
                  {CAPACITOR_COMMANDS}
                </pre>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
