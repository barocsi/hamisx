import { X_GENERATOR_TYPES, X_COLORS, type XGeneratorType, type XColor } from '../utils/drawX';

function trackEvent(action: string) {
  window.gtag?.('event', action, { event_category: 'controlbar' });
}

const TYPE_LABELS: Record<XGeneratorType, string> = {
  classic: 'Alap',
  bold: 'Vastag',
  tiny: 'Apró',
  wild: 'Vad',
  offset: 'Ferde',
  cross: 'Plusz',
};

const COLOR_LABELS: Record<XColor, string> = {
  blue: 'Kék',
  red: 'Piros',
  green: 'Zöld',
  black: 'Fekete',
};

const COLOR_CSS: Record<XColor, string> = {
  blue: '#3b82f6',
  red: '#ef4444',
  green: '#22c55e',
  black: '#a1a1aa',
};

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
  generatorType: XGeneratorType;
  onGeneratorTypeChange: (type: XGeneratorType) => void;
  xColor: XColor;
  onColorChange: (color: XColor) => void;
  onSave: () => void;
  onScreenshot: () => void;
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
  tone?: 'default' | 'success' | 'info' | 'purple';
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-emerald-500/15 text-emerald-100 border-emerald-400/25 hover:bg-emerald-500/25 hover:border-emerald-400/40 hover:shadow-[0_0_12px_rgba(16,185,129,0.2)] active:bg-emerald-500/30'
      : tone === 'info'
        ? 'bg-blue-500/15 text-blue-100 border-blue-400/25 hover:bg-blue-500/25 hover:border-blue-400/40 hover:shadow-[0_0_12px_rgba(59,130,246,0.2)] active:bg-blue-500/30'
        : tone === 'purple'
          ? 'bg-purple-500/15 text-purple-100 border-purple-400/25 hover:bg-purple-500/25 hover:border-purple-400/40 hover:shadow-[0_0_12px_rgba(168,85,247,0.2)] active:bg-purple-500/30'
          : 'bg-zinc-800/45 text-zinc-200 border-zinc-700/35 hover:bg-zinc-700/60 hover:border-zinc-600/50 hover:shadow-[0_0_10px_rgba(255,255,255,0.04)] active:bg-zinc-700/80';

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
        'transition-all duration-150 ease-out',
        'hover:scale-[1.04] hover:-translate-y-[1px]',
        'active:scale-[0.95] active:translate-y-0',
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
        'bg-zinc-800/45 text-zinc-200 border-zinc-700/35',
        'hover:bg-zinc-700/60 hover:border-zinc-600/50 hover:shadow-[0_0_10px_rgba(255,255,255,0.04)]',
        'transition-all duration-150 ease-out',
        'hover:scale-[1.01] hover:-translate-y-[1px]',
        'active:scale-[0.98] active:translate-y-0 active:bg-zinc-700/80',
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

/** Screenshot icon SVG */
function ScreenshotIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3H3v3" />
      <path d="M18 3h3v3" />
      <path d="M6 21H3v-3" />
      <path d="M18 21h3v-3" />
      <rect x="7" y="7" width="10" height="10" rx="1" />
    </svg>
  );
}

function RegenerateXIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
  );
}

export function ControlBar({
  mode = 'editor',
  onRegenerate,
  onScaleUp,
  onScaleDown,
  onThicken,
  onThin,
  onMoreRandom,
  onLessRandom,
  onMoreContrast,
  onLessContrast,
  generatorType,
  onGeneratorTypeChange,
  xColor,
  onColorChange,
  onSave,
  onScreenshot,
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
        <IconButton label="Fotó" onClick={() => { trackEvent('capture_photo'); onSave(); }} tone="success" big>
          <CameraIcon className="w-9 h-9" />
          <span className="text-sm font-semibold tracking-tight">Fotó</span>
        </IconButton>
      </div>
    );
  }

  // On iOS, share and save both open the share sheet, so hide the redundant share button
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Editor mode: share + save + screenshot buttons
  const actionButtonsInner = (
    <>
      {onShare && !isIOS && (
        <IconButton label="Küldés" onClick={() => { trackEvent('share'); onShare!(); }} tone="info" compact>
          <ShareIcon className="w-6 h-6" />
          <span className="text-[10px] font-semibold tracking-tight">Küldés</span>
        </IconButton>
      )}
      <IconButton label="Mentés" onClick={() => { trackEvent('save'); onSave(); }} tone="success" compact>
        <DownloadIcon className="w-6 h-6" />
        <span className="text-[10px] font-semibold tracking-tight">Mentés</span>
      </IconButton>
      <IconButton label="Képernyőkép" onClick={() => { trackEvent('screenshot'); onScreenshot(); }} tone="purple" compact>
        <ScreenshotIcon className="w-6 h-6" />
        <span className="text-[10px] font-semibold tracking-tight">Képernyőkép</span>
      </IconButton>
    </>
  );

  const actionButtonsMobile = (
    <div className="shrink-0 flex items-center gap-1">
      {actionButtonsInner}
    </div>
  );

  const actionButtonsDesktop = (
    <ButtonGroup label="Mentés">
      {actionButtonsInner}
    </ButtonGroup>
  );

  return (
    <div className="w-full shrink-0 bg-zinc-900/75 backdrop-blur border-t border-zinc-800/60 px-2 py-2">
      {/* Mobile: accordion + save */}
      <div className="md:hidden">
        <div className="flex items-stretch gap-2">
            <IconButton label="Típus váltás" onClick={() => {
              const idx = X_GENERATOR_TYPES.indexOf(generatorType);
              const next = X_GENERATOR_TYPES[(idx + 1) % X_GENERATOR_TYPES.length];
              trackEvent(`type_${next}`);
              onGeneratorTypeChange(next);
            }} compact>
              <RegenerateXIcon className="w-5 h-5" />
              <span className="text-[10px] tabular-nums opacity-80">{TYPE_LABELS[generatorType]}</span>
            </IconButton>

            <IconButton label="X váltogatása!" onClick={() => { trackEvent('regenerate'); onRegenerate(); }} compact>
              <svg viewBox="0 0 24 24" className="w-5 h-5 animate-[wobble_3s_ease-in-out_infinite]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 4v6h6" />
                <path d="M23 20v-6h-6" />
                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15" />
              </svg>
              <span className="text-[10px] tabular-nums opacity-80">Hangol</span>
            </IconButton>

          <WideButton
            label="Szűrők"
            onClick={() => { trackEvent(isConfigOpen ? 'filters_close' : 'filters_open'); onConfigOpenChange(!isConfigOpen); }}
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

          {actionButtonsMobile}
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
                <IconButton label="Kisebb" onClick={() => { trackEvent('scale_down'); onScaleDown(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="7" y1="11" x2="15" y2="11" />
                  </svg>
                </IconButton>
                <IconButton label="Nagyobb" onClick={() => { trackEvent('scale_up'); onScaleUp(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="7" y1="11" x2="15" y2="11" />
                    <line x1="11" y1="7" x2="11" y2="15" />
                  </svg>
                </IconButton>
              </ButtonGroup>

              <ButtonGroup label="Szín">
                <IconButton label="Szín váltás" onClick={() => {
                  const idx = X_COLORS.indexOf(xColor);
                  const next = X_COLORS[(idx + 1) % X_COLORS.length];
                  trackEvent(`color_${next}`);
                  onColorChange(next);
                }} compact>
                  <div className="w-5 h-5 rounded-full border border-zinc-500/50" style={{ backgroundColor: COLOR_CSS[xColor] }} />
                  <span className="text-[10px] leading-none">{COLOR_LABELS[xColor]}</span>
                </IconButton>
              </ButtonGroup>

              <ButtonGroup label="Vastagság">
                <IconButton label="Vékonyabb" onClick={() => { trackEvent('thin'); onThin(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </IconButton>
                <IconButton label="Vastagabb" onClick={() => { trackEvent('thicken'); onThicken(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 15 12 9 18 15" />
                  </svg>
                </IconButton>
              </ButtonGroup>

              <ButtonGroup label="Összevissza">
                <IconButton label="Kevesebb" onClick={() => { trackEvent('less_random'); onLessRandom(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </IconButton>
                <IconButton label="Több" onClick={() => { trackEvent('more_random'); onMoreRandom(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 15 12 9 18 15" />
                  </svg>
                </IconButton>
              </ButtonGroup>

              <ButtonGroup label="Kontraszt">
                <IconButton label="Halványabb" onClick={() => { trackEvent('less_contrast'); onLessContrast(); }} compact>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </IconButton>
                <IconButton label="Sötétebb" onClick={() => { trackEvent('more_contrast'); onMoreContrast(); }} compact>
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
        <ButtonGroup label={TYPE_LABELS[generatorType]}>
          <IconButton label="Típus váltás" onClick={() => {
            const idx = X_GENERATOR_TYPES.indexOf(generatorType);
            const next = X_GENERATOR_TYPES[(idx + 1) % X_GENERATOR_TYPES.length];
            trackEvent(`type_${next}`);
            onGeneratorTypeChange(next);
          }} compact>
            <RegenerateXIcon className="w-5 h-5" />
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label="Váltogasd">
          <IconButton label="Váltogasd" onClick={() => { trackEvent('regenerate'); onRegenerate(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5 animate-[wobble_3s_ease-in-out_infinite]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 4v6h6" />
              <path d="M23 20v-6h-6" />
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15" />
            </svg>
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label="Méret">
          <IconButton label="Kisebb" onClick={() => { trackEvent('scale_down'); onScaleDown(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="7" y1="11" x2="15" y2="11" />
            </svg>
          </IconButton>
          <IconButton label="Nagyobb" onClick={() => { trackEvent('scale_up'); onScaleUp(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="7" y1="11" x2="15" y2="11" />
              <line x1="11" y1="7" x2="11" y2="15" />
            </svg>
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label="Szín">
          <IconButton label="Szín váltás" onClick={() => {
            const idx = X_COLORS.indexOf(xColor);
            const next = X_COLORS[(idx + 1) % X_COLORS.length];
            trackEvent(`color_${next}`);
            onColorChange(next);
          }} compact>
            <div className="w-5 h-5 rounded-full border border-zinc-500/50" style={{ backgroundColor: COLOR_CSS[xColor] }} />
            <span className="text-[10px] leading-none">{COLOR_LABELS[xColor]}</span>
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label="Vastagság">
          <IconButton label="Vékonyabb" onClick={() => { trackEvent('thin'); onThin(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </IconButton>
          <IconButton label="Vastagabb" onClick={() => { trackEvent('thicken'); onThicken(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 15 12 9 18 15" />
            </svg>
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label="Összevissza">
          <IconButton label="Kevesebb" onClick={() => { trackEvent('less_random'); onLessRandom(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </IconButton>
          <IconButton label="Több" onClick={() => { trackEvent('more_random'); onMoreRandom(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 15 12 9 18 15" />
            </svg>
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label="Kontraszt">
          <IconButton label="Halványabb" onClick={() => { trackEvent('less_contrast'); onLessContrast(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </IconButton>
          <IconButton label="Sötétebb" onClick={() => { trackEvent('more_contrast'); onMoreContrast(); }} compact>
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 15 12 9 18 15" />
            </svg>
          </IconButton>
        </ButtonGroup>

        <ButtonGroup label={isFullscreen ? 'Kilép' : 'Teljes'}>
          <IconButton label="Teljes képernyő" onClick={() => { trackEvent(isFullscreen ? 'fullscreen_exit' : 'fullscreen_enter'); onFullscreen(); }} compact>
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

        {actionButtonsDesktop}
      </div>
    </div>
  );
}
