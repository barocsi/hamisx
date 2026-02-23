interface ControlBarProps {
  seed: number;
  onRegenerate: () => void;
  onScaleUp: () => void;
  onScaleDown: () => void;
  onThicken: () => void;
  onThin: () => void;
  onMoreRandom: () => void;
  onLessRandom: () => void;
  onMoreContrast: () => void;
  onLessContrast: () => void;
  onSave: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
}

function IconButton({
  label,
  onClick,
  children,
  compact,
  tone = 'default',
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  compact?: boolean;
  tone?: 'default' | 'success';
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-emerald-500/15 text-emerald-100 border-emerald-400/25 hover:bg-emerald-500/20'
      : 'bg-zinc-800/45 text-zinc-200 border-zinc-700/35 hover:bg-zinc-800/70';

  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={[
        'shrink-0 select-none',
        'flex flex-col items-center justify-center gap-0.5',
        'border',
        'rounded-xl',
        'active:scale-[0.98] transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
        compact ? 'min-w-[48px] min-h-[48px] px-2 py-1' : 'min-w-[64px] min-h-[56px] px-3 py-1.5',
        toneClass,
      ].join(' ')}
    >
      {children}
    </button>
  );
}

function ButtonGroup({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="shrink-0 flex flex-col items-center">
      <div className="flex items-center gap-1 rounded-xl bg-zinc-800/35 border border-zinc-700/30 p-1">
        {children}
      </div>
      <span className="text-[10px] leading-none text-zinc-400 mt-1">{label}</span>
    </div>
  );
}

export function ControlBar({
  seed,
  onRegenerate,
  onScaleUp,
  onScaleDown,
  onThicken,
  onThin,
  onMoreRandom,
  onLessRandom,
  onMoreContrast,
  onLessContrast,
  onSave,
  onFullscreen,
  isFullscreen,
}: ControlBarProps) {
  return (
    <div className="w-full shrink-0 bg-zinc-900/95 backdrop-blur border-t border-zinc-800/60 px-2 py-2">
      <div className="mx-auto flex items-center gap-2 overflow-x-auto md:overflow-x-visible md:justify-center whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <IconButton label="Új X generálás" onClick={onRegenerate}>
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 4v6h-6" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
        <span className="text-[10px] tabular-nums opacity-90">{seed}</span>
      </IconButton>

      <ButtonGroup label="Méret">
        <IconButton label="Kisebb" onClick={onScaleDown} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="7" y1="11" x2="15" y2="11" />
          </svg>
        </IconButton>
        <IconButton label="Nagyobb" onClick={onScaleUp} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="7" y1="11" x2="15" y2="11" />
            <line x1="11" y1="7" x2="11" y2="15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <ButtonGroup label="Vastagság">
        <IconButton label="Vékonyabb" onClick={onThin} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </IconButton>
        <IconButton label="Vastagabb" onClick={onThicken} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 15 12 9 18 15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <ButtonGroup label="Véletlenszerű">
        <IconButton label="Kevesebb" onClick={onLessRandom} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </IconButton>
        <IconButton label="Több" onClick={onMoreRandom} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 15 12 9 18 15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <ButtonGroup label="Kontraszt">
        <IconButton label="Halványabb" onClick={onLessContrast} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </IconButton>
        <IconButton label="Sötétebb" onClick={onMoreContrast} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 15 12 9 18 15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <IconButton label="Kép mentése" onClick={onSave} tone="success">
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span className="text-[10px]">Mentés</span>
      </IconButton>

      <IconButton label="Teljes képernyő" onClick={onFullscreen}>
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {isFullscreen ? (
            <>
              <polyline points="4 14 10 14 10 20" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </>
          ) : (
            <>
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </>
          )}
        </svg>
        <span className="text-[10px]">{isFullscreen ? 'Kilép' : 'Teljes'}</span>
      </IconButton>
      </div>
    </div>
  );
}
