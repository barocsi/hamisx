import { useState, useEffect } from 'react';

const COOKIE_NAME = 'hamisx_consent';
const GA_ID = 'G-F1BGFJGCH6';

function getConsent(): boolean {
  return document.cookie.split('; ').some(c => c.startsWith(`${COOKIE_NAME}=1`));
}

function setConsent() {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${COOKIE_NAME}=1; expires=${expires}; path=/; SameSite=Lax`;
}

function loadGA() {
  if (document.querySelector(`script[src*="gtag/js?id=${GA_ID}"]`)) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function (...args: unknown[]) { window.dataLayer!.push(args); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getConsent()) {
      loadGA();
    } else {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 max-w-md w-full shadow-2xl text-center">
        <p className="text-white text-sm sm:text-base leading-relaxed mb-6">
          Weboldalunk sütiket és hasonló technológiákat használ a látogatói
          élmény javítása, valamint statisztikai célú elemzések készítése
          érdekében.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => {
              window.location.href = 'https://atlatszo.hu';
            }}
            className="px-5 py-2.5 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-zinc-300 text-sm font-medium transition-colors cursor-pointer"
          >
            Nem
          </button>
          <button
            onClick={() => {
              setConsent();
              loadGA();
              setVisible(false);
            }}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black text-sm font-medium transition-colors cursor-pointer"
          >
            Elfogadom
          </button>
        </div>
      </div>
    </div>
  );
}
