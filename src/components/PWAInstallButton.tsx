import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install App"
        title="Install Calculator as a standalone app"
        className={`flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
          isInstallable
            ? 'bg-[#0078D7] hover:bg-[#005A9E] text-white'
            : 'bg-[#2D2D2D] hover:bg-[#3A3A3A] text-[#4CC2FF] border border-[#4CC2FF]/35'
        }`}
      >
        <svg
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#252526] border border-[#3A3A3A] p-5 shadow-2xl text-white">
            <h2 id="install-guide-title" className="text-[17px] font-bold text-[#4CC2FF]">
              {isIOS ? 'Install on iPhone / iPad' : 'Install as Desktop App'}
            </h2>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-[14px] text-[#E0E0E0] list-decimal list-inside">
                <li>
                  Tap the <strong className="text-white">Share</strong> button in the Safari
                  toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                </li>
              </ol>
            ) : (
              <div className="mt-3 space-y-2.5 text-[14px] text-[#E0E0E0]">
                {isInIframe && (
                  <p className="rounded bg-[#1E1E1E] border border-[#353535] p-2.5 text-[13px] text-[#A0A0A0]">
                    You are currently viewing this inside an embedded preview. Open the app
                    URL in its own browser tab first to enable one-click installation.
                  </p>
                )}
                <p>To download and run this calculator as a standalone desktop window:</p>
                <ul className="space-y-1.5 list-disc list-inside text-[13px]">
                  <li>
                    <strong className="text-white">Chrome / Edge:</strong> Click the{' '}
                    <strong className="text-white">Install</strong> icon in the address bar (or
                    menu → <strong className="text-white">Cast, save, and share → Install</strong>).
                  </li>
                  <li>
                    <strong className="text-white">Safari (Mac):</strong> Click{' '}
                    <strong className="text-white">File → Add to Dock</strong>.
                  </li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-[6px] bg-[#0078D7] hover:bg-[#005A9E] py-2 text-[14px] font-medium text-white transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
