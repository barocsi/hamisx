import { useState, useEffect } from 'react';

const COOKIE_NAME = 'hamisx_consent';
const GA_ID = 'G-F1BGFJGCH6';

let didSendInitialPageView = false;

function getConsent(): boolean {
  return document.cookie.split('; ').some(c => c.startsWith(`${COOKIE_NAME}=1`));
}

function setConsent() {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${COOKIE_NAME}=1; expires=${expires}; path=/; SameSite=Lax`;
}

function grantAnalyticsConsentAndTrackPageView() {
  // Always queue to `dataLayer` even if gtag.js hasn't loaded yet.
  window.dataLayer = window.dataLayer || [];

  const callGtag = (...args: unknown[]) => {
    if (window.gtag) {
      window.gtag(...args);
      return;
    }
    window.dataLayer!.push(args);
  };

  callGtag('consent', 'update', {
    analytics_storage: 'granted',
    // Keep ads-related storage denied (no ads tracking).
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  if (didSendInitialPageView) return;
  didSendInitialPageView = true;

  // Re-run config after consent so GA4 actually starts sending hits.
  callGtag('config', GA_ID, { send_page_view: true });

  // Also send an explicit page_view to avoid relying on config behavior.
  callGtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search,
  });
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
      grantAnalyticsConsentAndTrackPageView();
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
              window.gtag?.('event', 'consent_reject', { event_category: 'consent' });
              window.location.href = 'https://atlatszo.hu';
            }}
            className="px-5 py-2.5 rounded-xl bg-zinc-700 hover:bg-zinc-600 text-zinc-300 text-sm font-medium transition-colors cursor-pointer"
          >
            Nem
          </button>
          <button
            onClick={() => {
              setConsent();
              grantAnalyticsConsentAndTrackPageView();
              window.gtag?.('event', 'consent_accept', { event_category: 'consent' });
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
