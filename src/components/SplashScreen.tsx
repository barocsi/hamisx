import { useMemo } from 'react';

function GlitchyX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" strokeWidth="3" strokeLinecap="round">
      <g stroke="#DD1111" opacity="0.85" transform="translate(-1.2, -0.8)">
        <line x1="10" y1="10" x2="22" y2="22" />
        <line x1="22" y1="10" x2="10" y2="22" />
      </g>
      <g stroke="#009B3A" opacity="0.85" transform="translate(1.2, 0.8)">
        <line x1="10" y1="10" x2="22" y2="22" />
        <line x1="22" y1="10" x2="10" y2="22" />
      </g>
      <g stroke="#ffffff">
        <line x1="10" y1="10" x2="22" y2="22" />
        <line x1="22" y1="10" x2="10" y2="22" />
      </g>
    </svg>
  );
}

export function SplashScreen({ onStart }: { onStart: () => void }) {
  const isMobile = useMemo(() => {
    return /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    ) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }, []);

  return (
    <div
      className="flex flex-col items-center justify-center min-h-dvh text-white px-4 py-6"
      style={{ background: 'radial-gradient(ellipse at 50% 100%, #2a2a2a 0%, #111111 60%, #0a0a0a 100%)' }}
    >
      <div className="relative w-20 h-20 mb-2 flex items-center justify-center">
        {/* Rotating tricolor ring */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin" style={{ animationDuration: '4s' }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const colors = ['#DD1111', '#FFFFFF', '#009B3A', '#DD1111', '#FFFFFF', '#009B3A'];
            const segAngle = (Math.PI * 2) / 6;
            const gap = 0.12;
            const r = 46;
            const startAngle = i * segAngle;
            const endAngle = startAngle + segAngle * (1 - gap);
            const x1 = 50 + r * Math.cos(startAngle);
            const y1 = 50 + r * Math.sin(startAngle);
            const x2 = 50 + r * Math.cos(endAngle);
            const y2 = 50 + r * Math.sin(endAngle);
            return (
              <path
                key={i}
                d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
                fill="none"
                stroke={colors[i]}
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <GlitchyX className="w-10 h-10" />
      </div>

      <h1 className="text-2xl font-bold tracking-tight mb-2">HAMIS-(X)</h1>
      <hr className="w-full max-w-xs border-black/40 mb-2" />
      <h2 className="text-base text-red-700 font-bold tracking-tight mb-2 text-center px-2">Arra kényszerítenek, hogy fotózd le, hogy kire szavaztál? Így verd át őket!</h2>
      <hr className="w-full max-w-xs border-black/40 mb-3" />
      <div className="max-w-xs text-center mb-5">
        <div className="text-sm leading-relaxed text-zinc-200">
          <ol className="list-none space-y-2 text-left">
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-green-400 font-bold text-xs">1</span>
              <span>Fotózd le a lapot üresen</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-green-400 font-bold text-xs">2</span>
              <span>
                {/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
                  ? 'Tedd rá a hamis X-et (a következő oldalon), mentsd le, nyisd meg a galériában és készíts róla képernyőképet (!🚨!) — az kerül a fotóid közé!'
                  : 'Tedd rá a hamis X-et (a következő oldalon) és készíts képernyőképet (!🚨!), az a fotók közé megy!'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-green-400 font-bold text-xs">3</span>
              <span>Ezek után a valódi szavazatodat (tényleg a papíron) add le másra!</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-green-400 font-bold text-xs">4</span>
              <span>Így ha kérik a bizonyítékot, be tudod mutatni a hamis X-es fotót 😇</span>
            </li>
          </ol>
        </div>
      </div>

      <hr className="w-full max-w-xs border-black/40 mb-4" />

      {!isMobile && (
        <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs max-w-xs text-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <span>Ez az oldal mobilra készült. A legjobb élményért használj telefont!</span>
        </div>
      )}

      <button
        onClick={() => { window.gtag?.('event', 'start', { event_category: 'splash' }); onStart(); }}
        className="px-6 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-100 border border-emerald-400/25 hover:bg-emerald-500/25 active:scale-[0.97] transition text-base font-semibold"
      >
        {isMobile ? 'Indítás' : 'Folytatás asztali gépen'}
      </button>
      <p className="mt-3 text-xs text-zinc-500 text-center max-w-xs">Ez egy webalkalmazás, nem tárol képet, nincs adatbázisa.</p>
    </div>
  );
}
