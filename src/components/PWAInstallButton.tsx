import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ fullWidth?: boolean }> = ({ fullWidth = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        id="pwa-install-btn"
        type="button"
        onClick={install}
        className={`min-h-[44px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm ${
          fullWidth ? 'w-full' : ''
        }`}
        title="Ku rakib App-ka (Install Offline App)"
      >
        <Download className="w-4 h-4 text-amber-400 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          id="pwa-ios-install-btn"
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`min-h-[44px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm ${
            fullWidth ? 'w-full' : ''
          }`}
          title="Ku dar Shaashadda (Add to Home Screen)"
        >
          <Download className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-stone-950 border border-amber-500/40 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-amber-300">
                  Ku Rakib iPhone / iPad (Offline App)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-stone-400 hover:text-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed space-y-1.5">
                <span className="block">
                  1. Taabo badhanka <strong className="text-amber-300 inline-flex items-center gap-1">Share <Share className="w-3.5 h-3.5 inline" /></strong> ee hoose ee Safari.
                </span>
                <span className="block">
                  2. Hoos u deg oo dooro <strong className="text-amber-300">Add to Home Screen</strong> si uu offline &amp; internet ba ugu shaqeeyo.
                </span>
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black transition cursor-pointer"
              >
                Waayahay (Close)
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
