import { useRef, useEffect, useCallback } from 'react';

function EmailImage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;
    const w = 140;
    const h = 16;
    c.width = w * dpr;
    c.height = h * dpr;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#a1a1aa';
    ctx.textAlign = 'right';
    // Split to frustrate simple OCR scrapers
    const parts = ['in', 'fo', '@', 'ham', 'isx', '.c', 'om'];
    ctx.fillText(parts.join(''), w, 12);
  }, []);

  const handleClick = useCallback(() => {
    window.gtag?.('event', 'email_click', { event_category: 'header' });
    const a = [105, 110, 102, 111, 64, 104, 97, 109, 105, 115, 120, 46, 99, 111, 109];
    window.location.href = 'mai' + 'lto:' + a.map(c => String.fromCharCode(c)).join('');
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="cursor-pointer hover:opacity-80 transition-opacity"
      aria-label="Email"
    />
  );
}

export function Header() {
  return (
    <header className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 shrink-0">
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      >
        {/* Red layer — offset left & up */}
        <g stroke="#DD1111" opacity="0.85" transform="translate(-1.2, -0.8)">
          <line x1="10" y1="10" x2="22" y2="22" />
          <line x1="22" y1="10" x2="10" y2="22" />
        </g>
        {/* Green layer — offset right & down */}
        <g stroke="#009B3A" opacity="0.85" transform="translate(1.2, 0.8)">
          <line x1="10" y1="10" x2="22" y2="22" />
          <line x1="22" y1="10" x2="10" y2="22" />
        </g>
        {/* White main X on top */}
        <g stroke="#ffffff">
          <line x1="10" y1="10" x2="22" y2="22" />
          <line x1="22" y1="10" x2="10" y2="22" />
        </g>
      </svg>
      <span className="min-w-0 truncate text-base text-sm tracking-tight text-white">
        <span className="font-semibold">HAMIS (X)</span><span style={{ opacity: 0.5, fontSize: '0.9em' }}> - Verd át a Csalókat!</span>
      </span>
      <div className="ml-auto">
        <EmailImage />
      </div>
    </header>
  );
}
