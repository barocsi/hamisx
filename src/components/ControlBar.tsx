interface ControlBarProps {
  mode?: 'capture' | 'editor';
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
  onShare?: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
  isConfigOpen: boolean;
  onConfigOpenChange: (open: boolean) => void;
}

function IconButton({
  label,
  onClick,
  children,
  compact,
  big,
  stretch,
  tone = 'default',
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  compact?: boolean;
  big?: boolean;
  stretch?: boolean;
  tone?: 'default' | 'success' | 'info';
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-emerald-500/15 text-emerald-100 border-emerald-400/25 hover:bg-emerald-500/20'
      : tone === 'info'
        ? 'bg-blue-500/15 text-blue-100 border-blue-400/25 hover:bg-blue-500/20'
        : 'bg-zinc-800/45 text-zinc-200 border-zinc-700/35 hover:bg-zinc-800/70';

  const sizeClass = big
    ? 'min-w-[104px] min-h-[120px] px-4 py-3'
    : compact
      ? 'min-w-[48px] min-h-[48px] px-2 py-1'
      : 'min-w-[64px] min-h-[56px] px-3 py-1.5';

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
        sizeClass,
        stretch ? 'self-stretch h-full' : '',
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

function WideButton({
  label,
  onClick,
  icon,
  rightIcon,
}: {
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
  rightIcon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={[
        'flex-1 min-w-0',
        'flex items-center gap-3',
        'border rounded-xl',
        'px-3 py-3',
        'bg-zinc-800/45 text-zinc-200 border-zinc-700/35 hover:bg-zinc-800/70',
        'active:scale-[0.99] transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
      ].join(' ')}
    >
      <span className="shrink-0">{icon}</span>
      <span className="truncate text-sm font-medium">{label}</span>
      <span className="ml-auto shrink-0 text-zinc-300">{rightIcon}</span>
    </button>
  );
}

/** Camera icon SVG for capture mode */
function CameraIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

/** Share icon SVG */
function ShareIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

/** Download icon SVG for save/editor mode */
function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export function ControlBar({
  mode = 'editor',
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
  onShare,
  onFullscreen,
  isFullscreen,
  isConfigOpen,
  onConfigOpenChange,
}: ControlBarProps) {
  // Capture mode: just show the green photo button, centered
  if (mode === 'capture') {
    return (
      <div className="w-full shrink-0 bg-zinc-900/75 backdrop-blur border-t border-zinc-800/60 px-2 py-3 flex justify-center">
        <IconButton label="Fotó" onClick={onSave} tone="success" big>
          <CameraIcon className="w-9 h-9" />
          <span className="text-sm font-semibold tracking-tight">Fotó</span>
        </IconButton>
      </div>
    );
  }

  // On iOS, share and save both open the share sheet, so hide the redundant share button
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Editor mode: share + save buttons
  const actionButtons = (
    <div className="shrink-0 flex items-center gap-1">
      {onShare && !isIOS && (
        <IconButton label="Küldés" onClick={onShare} tone="info" compact>
          <ShareIcon className="w-6 h-6" />
          <span className="text-[10px] font-semibold tracking-tight">Küldés</span>
        </IconButton>
      )}
      <IconButton label="Mentés" onClick={onSave} tone="success" compact>
        <DownloadIcon className="w-6 h-6" />
        <span className="text-[10px] font-semibold tracking-tight">Mentés</span>
      </IconButton>
    </div>
  );

  return (
    <div className="w-full shrink-0 bg-zinc-900/75 backdrop-blur border-t border-zinc-800/60 px-2 py-2">
      {/* Mobile: accordion + save */}
      <div className="md:hidden">
        <div className="flex items-stretch gap-2">
            <IconButton label="X váltogatása!" onClick={onRegenerate} compact>
              <svg viewBox="0 0 24 24" className="w-5 h-5 animate-[wobble_3s_ease-in-out_infinite]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <style>{`
                  @keyframes wobble {
                    0%, 100% { transform: rotate(0deg) scale(1); }
                    15% { transform: rotate(2deg) scale(1.02); }
                    30% { transform: rotate(-1.5deg) scale(0.98); }
                    45% { transform: rotate(1deg) scale(1.01); }
                    60% { transform: rotate(-2deg) scale(0.99); }
                    75% { transform: rotate(1.5deg) scale(1.01); }
                    90% { transform: rotate(-0.5deg) scale(1); }
                  }
                `}</style>
                <path d="M5 5 C7 8, 10 12, 12 13 C14 15, 17 18, 19 19" />
                <path d="M19 5 C17 7, 14 11, 12 13 C10 15, 7 18, 5 19" />
              </svg>
              <span className="text-[10px] tabular-nums opacity-80">X váltogatása!</span>
            </IconButton>

          <WideButton
            label="Szűrők"
            onClick={() => onConfigOpenChange(!isConfigOpen)}
            icon={
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="21" x2="4" y2="14" />
                <line x1="4" y1="10" x2="4" y2="3" />
                <line x1="12" y1="21" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12" y2="3" />
                <line x1="20" y1="21" x2="20" y2="16" />
                <line x1="20" y1="12" x2="20" y2="3" />
                <line x1="1" y1="14" x2="7" y2="14" />
                <line x1="9" y1="8" x2="15" y2="8" />
                <line x1="17" y1="16" x2="23" y2="16" />
              </svg>
            }
            rightIcon={
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {isConfigOpen ? <polyline points="6 15 12 9 18 15" /> : <polyline points="6 9 12 15 18 9" />}
              </svg>
            }
          />

          {actionButtons}
        </div>

        <div
          className={[
            'overflow-hidden',
            'transition-[max-height,opacity,transform] duration-250 ease-out',
            isConfigOpen ? 'max-h-[140px] opacity-100 translate-y-0' : 'max-h-0 opacity-0 -translate-y-1 pointer-events-none',
          ].join(' ')}
          aria-hidden={!isConfigOpen}
        >
          <div className="relative pt-2">
            {/* Scroll affordance: fade + chevrons (does not block dragging) */}
            <div className="pointer-events-none absolute right-0 top-2 bottom-0 w-12 bg-gradient-to-l from-zinc-900/75 to-transparent" />
            <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-zinc-300/70 animate-pulse">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
                <polyline points="5 18 11 12 5 6" />
              </svg>
            </div>

            <div className="pr-10 flex items-center gap-2 overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

              <ButtonGroup label="Összevissza">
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
            </div>
          </div>
        </div>
      </div>

      {/* Desktop/tablet: keep richer layout */}
      <div className="hidden md:flex items-stretch gap-2">
        <ButtonGroup label="Váltogasd">
          <IconButton label="Váltogasd" onClick={onRegenerate} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 4v6h-6" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            <span className="text-[10px] tabular-nums opacity-80">{seed}</span>
          </IconButton>
        </ButtonGroup>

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

        <ButtonGroup label="Összevissza">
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

        <ButtonGroup label={isFullscreen ? 'Kilép' : 'Teljes'}>
          <IconButton label="Teljes képernyő" onClick={onFullscreen} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
          </IconButton>
        </ButtonGroup>

        {actionButtons}
      </div>
    </div>
  );
}
