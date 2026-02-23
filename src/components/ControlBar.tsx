interface ControlBarProps {
  seed: number;
  onRegenerate: () => void;
  onScaleUp: () => void;
  onScaleDown: () => void;
  onThicken: () => void;
  onThin: () => void;
  onMoreUniform: () => void;
  onLessUniform: () => void;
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
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] py-1
        text-zinc-300 hover:text-white active:scale-95 transition-transform
        ${compact ? 'min-w-[36px] px-1' : 'min-w-[44px] px-2'}`}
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
    <div className="flex flex-col items-center">
      <div className="flex items-center rounded-lg bg-zinc-800/60 overflow-hidden">
        {children}
      </div>
      <span className="text-[9px] text-zinc-500 mt-0.5">{label}</span>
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
  onMoreUniform,
  onLessUniform,
  onMoreContrast,
  onLessContrast,
  onSave,
  onFullscreen,
  isFullscreen,
}: ControlBarProps) {
  return (
    <div className="flex items-center justify-around bg-zinc-900/95 backdrop-blur px-1 py-1 shrink-0">
      <IconButton label="Regenerate X" onClick={onRegenerate}>
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 4v6h-6" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
        <span className="text-[10px] tabular-nums">{seed}</span>
      </IconButton>

      <ButtonGroup label="Size">
        <IconButton label="Smaller" onClick={onScaleDown} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="7" y1="11" x2="15" y2="11" />
          </svg>
        </IconButton>
        <div className="w-px h-5 bg-zinc-700" />
        <IconButton label="Bigger" onClick={onScaleUp} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="7" y1="11" x2="15" y2="11" />
            <line x1="11" y1="7" x2="11" y2="15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <ButtonGroup label="Thick">
        <IconButton label="Thinner" onClick={onThin} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </IconButton>
        <div className="w-px h-5 bg-zinc-700" />
        <IconButton label="Thicker" onClick={onThicken} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 15 12 9 18 15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <ButtonGroup label="Randomness">
        <IconButton label="Less uniform" onClick={onLessUniform} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </IconButton>
        <div className="w-px h-5 bg-zinc-700" />
        <IconButton label="More uniform" onClick={onMoreUniform} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 15 12 9 18 15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <ButtonGroup label="Contrast">
        <IconButton label="Less contrast" onClick={onLessContrast} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </IconButton>
        <div className="w-px h-5 bg-zinc-700" />
        <IconButton label="More contrast" onClick={onMoreContrast} compact>
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 15 12 9 18 15" />
          </svg>
        </IconButton>
      </ButtonGroup>

      <IconButton label="Save image" onClick={onSave}>
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span className="text-[10px]">Save</span>
      </IconButton>

      <IconButton label="Toggle fullscreen" onClick={onFullscreen}>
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
        <span className="text-[10px]">{isFullscreen ? 'Exit' : 'Full'}</span>
      </IconButton>
    </div>
  );
}
