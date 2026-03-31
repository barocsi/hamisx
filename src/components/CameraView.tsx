import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCamera } from '../hooks/useCamera';
import { useFullscreen } from '../hooks/useFullscreen';
import { drawX, randomSeed, type XGeneratorType, type XColor } from '../utils/drawX';
import { drawMagnifier } from '../utils/magnifier';
import { ControlBar } from './ControlBar';

export function CameraView({ hideChrome }: { hideChrome: (hide: boolean) => void }) {
  const { videoRef, status, error, facingMode, switchCamera } = useCamera();
  const isMobile = useMemo(() => {
    return /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    ) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);

  // Two-screen flow: null = capture mode, set = editor mode
  const [capturedImage, setCapturedImage] = useState<HTMLCanvasElement | null>(null);

  const [seed, setSeed] = useState(randomSeed);
  const [xScale, setXScale] = useState(1.0);
  const [xThickness, setXThickness] = useState(1.5);
  const [randomness, setRandomness] = useState(0.5);
  const [contrast, setContrast] = useState(0.5);
  const [generatorType, setGeneratorType] = useState<XGeneratorType>('classic');
  const [xColor, setXColor] = useState<XColor>('blue');
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [mirrored, setMirrored] = useState(facingMode === 'user'); // front camera starts mirrored
  const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
  const [xPos, setXPos] = useState<{ x: number; y: number } | null>(null);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const xPosAtDragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  // X overlay cache for performance
  const xCacheRef = useRef<HTMLCanvasElement | null>(null);
  const xCacheParamsRef = useRef<string>('');

  // Pulsing indicator state (using ref to avoid re-renders)
  const pulseStateRef = useRef({ startTime: 0 });

  // Keep parent informed about fullscreen state
  useEffect(() => {
    hideChrome(isFullscreen);
  }, [isFullscreen, hideChrome]);

  // Create offscreen canvases once
  useEffect(() => {
    offscreenRef.current = document.createElement('canvas');
    xCacheRef.current = document.createElement('canvas');
  }, []);

  // Render loop
  useEffect(() => {
    if (status !== 'active') return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const offscreen = offscreenRef.current;
    const xCache = xCacheRef.current;
    if (!video || !canvas || !offscreen || !xCache) return;

    const isEditor = capturedImage !== null;

    function render() {
      // In capture mode use video dimensions; in editor mode use captured image dimensions
      const vw = isEditor ? capturedImage!.width : video!.videoWidth;
      const vh = isEditor ? capturedImage!.height : video!.videoHeight;
      if (vw === 0 || vh === 0) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      // Size canvases to source resolution
      if (offscreen!.width !== vw || offscreen!.height !== vh) {
        offscreen!.width = vw;
        offscreen!.height = vh;
        canvas!.width = vw;
        canvas!.height = vh;
      }

      // Fit canvas into container while preserving aspect ratio
      const container = containerRef.current;
      if (container) {
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const videoAspect = vw / vh;
        const containerAspect = cw / ch;
        let cssW: number, cssH: number;
        if (videoAspect > containerAspect) {
          cssW = cw;
          cssH = cw / videoAspect;
        } else {
          cssH = ch;
          cssW = ch * videoAspect;
        }
        canvas!.style.width = `${cssW}px`;
        canvas!.style.height = `${cssH}px`;
        canvas!.style.left = `${(cw - cssW) / 2}px`;
        canvas!.style.top = `${(ch - cssH) / 2}px`;
      }

      const offCtx = offscreen!.getContext('2d')!;
      const dispCtx = canvas!.getContext('2d')!;

      // 1. Draw source image to offscreen
      if (isEditor) {
        offCtx.drawImage(capturedImage!, 0, 0, vw, vh);
      } else {
        // Mirror preview if toggled on
        if (mirrored) {
          offCtx.save();
          offCtx.translate(vw, 0);
          offCtx.scale(-1, 1);
          offCtx.drawImage(video!, 0, 0, vw, vh);
          offCtx.restore();
        } else {
          offCtx.drawImage(video!, 0, 0, vw, vh);
        }
      }

      // In editor mode: composite X overlay, magnifier, drag indicator
      if (isEditor) {
        // 2. Render/cache X overlay at higher resolution
        const xSize = Math.min(vw, vh) * 0.05 * xScale;
        const xParamsKey = `${seed}-${xSize}-${xThickness}-${randomness}-${contrast}-${generatorType}-${xColor}`;

        if (xCacheParamsRef.current !== xParamsKey) {
          const oversample = 3;
          const cacheSize = Math.ceil(xSize * 3 * oversample);
          xCache!.width = cacheSize;
          xCache!.height = cacheSize;

          const xCtx = xCache!.getContext('2d')!;
          xCtx.clearRect(0, 0, cacheSize, cacheSize);

          drawX(
            xCtx,
            cacheSize / 2,
            cacheSize / 2,
            xSize * oversample,
            seed,
            xThickness,
            randomness,
            contrast,
            generatorType,
            xColor
          );

          xCacheParamsRef.current = xParamsKey;
        }

        // Composite cached X onto offscreen at current position
        const xx = xPos ? xPos.x : vw / 2;
        const xy = xPos ? xPos.y : vh / 2;
        const drawSize = xSize * 3;
        offCtx.imageSmoothingEnabled = true;
        offCtx.imageSmoothingQuality = 'high';
        offCtx.drawImage(
          xCache!,
          xx - drawSize / 2,
          xy - drawSize / 2,
          drawSize,
          drawSize
        );

        // 3. Copy offscreen to visible
        dispCtx.drawImage(offscreen!, 0, 0);

        // 4. Draw magnifier on visible (reads from offscreen)
        const fx = focusPoint ? focusPoint.x : vw / 2;
        const fy = focusPoint ? focusPoint.y : vh / 2;
        drawMagnifier(dispCtx, offscreen!, fx, fy, vw);

        // 5. Animated tricolor ring — shown while dragging or during initial pulse
        const elapsed = Date.now() - pulseStateRef.current.startTime;
        const isPulsing = elapsed < 3600;
        const dragging = isDraggingRef.current;

        if (dragging || isPulsing) {
          // For initial pulse: flash on/off; while dragging: always visible
          let opacity = 1;
          if (isPulsing && !dragging) {
            const cycleLen = 600;
            const cyclePos = elapsed % cycleLen;
            if (cyclePos >= 400) { opacity = 0; } else {
              const fadeIn  = Math.min(1, cyclePos / 80);
              const fadeOut = Math.min(1, (400 - cyclePos) / 80);
              opacity = Math.min(fadeIn, fadeOut);
            }
          }

          if (opacity > 0) {
            const pulseRadius = xSize * 1.8;
            const rotation = (elapsed / 1200) * Math.PI * 2;
            const segAngle = (Math.PI * 2) / 6;
            const colors = ['#DD1111', '#FFFFFF', '#009B3A', '#DD1111', '#FFFFFF', '#009B3A'];
            const strokeW = Math.max(4, xSize * 0.13);

            dispCtx.save();
            dispCtx.globalAlpha = dragging ? 0.7 : opacity;
            dispCtx.lineWidth = strokeW;
            dispCtx.lineCap = 'butt';

            for (let i = 0; i < 6; i++) {
              const startAngle = rotation + i * segAngle;
              const endAngle   = startAngle + segAngle * 0.88;
              dispCtx.strokeStyle = colors[i];
              dispCtx.beginPath();
              dispCtx.arc(xx, xy, pulseRadius, startAngle, endAngle);
              dispCtx.stroke();
            }

            // Instruction text only during initial pulse (not while dragging)
            if (isPulsing && !dragging) {
              const fontSize = Math.max(14, xSize * 0.35);
              dispCtx.font = `600 ${fontSize}px system-ui, sans-serif`;
              dispCtx.textAlign = 'center';
              dispCtx.textBaseline = 'top';
              dispCtx.fillStyle = '#ffffff';
              dispCtx.shadowColor = 'rgba(0,0,0,0.7)';
              dispCtx.shadowBlur = 8;
              dispCtx.shadowBlur = 0;
            }

            dispCtx.restore();
          }
        }
      } else {
        // Capture mode: just copy video frame to display, no overlays
        dispCtx.drawImage(offscreen!, 0, 0);
      }

      rafRef.current = requestAnimationFrame(render);
    }

    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [status, seed, xScale, xThickness, randomness, contrast, generatorType, xColor, xPos, focusPoint, videoRef, capturedImage, mirrored, rotation]);

  // Map screen coords to canvas coords
  const screenToCanvas = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (canvas.width / rect.width),
        y: (e.clientY - rect.top) * (canvas.height / rect.height),
      };
    },
    [],
  );

  // Pointer handlers — only active in editor mode (for dragging X)
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!capturedImage) return; // no interaction in capture mode
      const pt = screenToCanvas(e);
      if (!pt) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      isDraggingRef.current = true;
      dragStartRef.current = pt;
      const currentX = xPos ?? { x: canvas.width / 2, y: canvas.height / 2 };
      xPosAtDragStartRef.current = currentX;
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      setFocusPoint(currentX);
    },
    [screenToCanvas, xPos, capturedImage],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDraggingRef.current || !dragStartRef.current) return;
      const pt = screenToCanvas(e);
      if (!pt) return;

      const dx = pt.x - dragStartRef.current.x;
      const dy = pt.y - dragStartRef.current.y;
      const newPos = {
        x: xPosAtDragStartRef.current.x + dx,
        y: xPosAtDragStartRef.current.y + dy,
      };
      setXPos(newPos);
      setFocusPoint(newPos);
    },
    [screenToCanvas],
  );

  const handlePointerUp = useCallback(() => {
    isDraggingRef.current = false;
    dragStartRef.current = null;
  }, []);

  // Capture: snapshot current video frame into a canvas
  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const isRotated = rotation === 90 || rotation === 270;
    const snap = document.createElement('canvas');
    snap.width = isRotated ? vh : vw;
    snap.height = isRotated ? vw : vh;
    const ctx = snap.getContext('2d')!;

    ctx.save();
    // Apply rotation
    if (rotation) {
      ctx.translate(snap.width / 2, snap.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.translate(-vw / 2, -vh / 2);
    }
    // Mirror capture to match the preview
    if (mirrored) {
      ctx.translate(vw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, vw, vh);
    ctx.restore();

    setCapturedImage(snap);
    // Reset X position to center for the new image
    setXPos(null);
    setFocusPoint(null);
    // Reset pulse animation timer
    pulseStateRef.current.startTime = Date.now();
  }, [videoRef, mirrored, rotation]);

  // Save flow: fullscreen-capable → instructions → preview; otherwise → download → popup
  const [saveStep, setSaveStep] = useState<'idle' | 'instructions' | 'preview' | 'downloaded'>('idle');
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const canFullscreen = typeof document.documentElement.requestFullscreen === 'function';

  // Direct download: saves the image file with a believable camera filename
  const handleSave = useCallback(async () => {
    const offscreen = offscreenRef.current;
    if (!offscreen) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      offscreen.toBlob(resolve, 'image/jpeg', 0.92),
    );
    if (!blob) return;
    const { saveBlob } = await import('../utils/capture');
    await saveBlob(blob);
  }, []);

  // Screenshot flow: fullscreen preview or download+popup
  const handleScreenshot = useCallback(async () => {
    if (canFullscreen) {
      setSaveStep('instructions');
    } else {
      const offscreen = offscreenRef.current;
      if (!offscreen) return;
      const blob = await new Promise<Blob | null>((resolve) =>
        offscreen.toBlob(resolve, 'image/jpeg', 0.92),
      );
      if (!blob) return;
      const { saveBlob } = await import('../utils/capture');
      await saveBlob(blob);
      setSaveStep('downloaded');
    }
  }, [canFullscreen]);

  const handleSaveContinue = useCallback(async () => {
    const offscreen = offscreenRef.current;
    if (!offscreen) return;
    const url = offscreen.toDataURL('image/jpeg', 0.95);
    setScreenshotUrl(url);
    setSaveStep('preview');
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Fullscreen denied — continue without it
    }
  }, []);

  const handleSaveClose = useCallback(async () => {
    setSaveStep('idle');
    setScreenshotUrl(null);
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
    }
  }, []);

  // Share via native share API
  const handleShare = useCallback(async () => {
    const offscreen = offscreenRef.current;
    if (!offscreen) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      offscreen.toBlob(resolve, 'image/jpeg', 0.92),
    );
    if (!blob) return;
    const file = new File([blob], 'hamisx.jpg', { type: 'image/jpeg' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch { /* cancelled */ }
    }
  }, []);

  // Back: return to capture mode
  const handleBack = useCallback(() => {
    setCapturedImage(null);
    setIsConfigOpen(false);
  }, []);

  const isEditor = capturedImage !== null;

  return (
    <>
      {/* Video element is always mounted so the ref is available when the stream arrives */}
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Save flow: instruction popup */}
      {saveStep === 'instructions' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center px-6" onClick={handleSaveClose}>
          <div className="max-w-sm text-center" onClick={(e) => e.stopPropagation()}>
            <p
              className="text-white text-lg font-semibold leading-relaxed mb-6 px-4 py-4 rounded-2xl bg-black/30"
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.5)' }}
            >
              Most a teljes képernyőt mutatjuk a kész (X)-elt fotóval, csinálj képernyőképet, hogy a fotóid közé mentse (így nem buksz le)! Ha kész vagy koppints a képre a visszatéréshez!
            </p>
            <button
              onClick={() => { window.gtag?.('event', 'save_continue', { event_category: 'save_flow' }); handleSaveContinue(); }}
              className="px-8 py-3 rounded-xl bg-emerald-500/15 text-emerald-100 border border-emerald-400/25 hover:bg-emerald-500/25 active:scale-[0.97] transition text-lg font-semibold"
            >
              Tovább
            </button>
          </div>
        </div>
      )}

      {/* Save flow: fullscreen preview — tap to close */}
      {saveStep === 'preview' && screenshotUrl && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center"
          onClick={() => { window.gtag?.('event', 'preview_close', { event_category: 'save_flow' }); handleSaveClose(); }}
        >
          <img
            src={screenshotUrl}
            alt="Képernyőkép"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}

      {/* Save flow (iOS/no-fullscreen): file downloaded, show info popup */}
      {saveStep === 'downloaded' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center px-6" onClick={handleSaveClose}>
          <div className="max-w-sm text-center" onClick={(e) => e.stopPropagation()}>
            <p
              className="text-white text-lg font-semibold leading-relaxed mb-6 px-4 py-4 rounded-2xl bg-black/30"
              style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.5)' }}
            >
              Most, hogy letöltötted a filet, nyisd meg és készíts róla képernyőképet, hogy a fotóid közé kerüljön!
            </p>
            <button
              onClick={() => { window.gtag?.('event', 'save_done', { event_category: 'save_flow' }); handleSaveClose(); }}
              className="px-8 py-3 rounded-xl bg-emerald-500/15 text-emerald-100 border border-emerald-400/25 hover:bg-emerald-500/25 active:scale-[0.97] transition text-lg font-semibold"
            >
              Rendben
            </button>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="flex-1 flex items-center justify-center p-4 text-center">
          <div>
            <svg viewBox="0 0 24 24" className="w-12 h-12 mx-auto mb-3 text-red-400" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {status === 'loading' && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-zinc-400 text-sm animate-pulse">Kamera indítása...</div>
        </div>
      )}

      {status === 'active' && (
        <>
          <div ref={containerRef} className="flex-1 relative overflow-hidden bg-black">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="absolute touch-none"
              style={!isEditor && rotation ? { transform: `rotate(${rotation}deg)`, transformOrigin: 'center center' } : undefined}
            />

            {/* Capture mode: instructional text + shutter button overlaid on camera */}
            {!isEditor && (
              <>
                <div className="absolute inset-x-0 bottom-[130px] flex justify-center pointer-events-none z-10">
                  <span
                    className="text-white text-2xl font-semibold text-center px-5 py-2 rounded-xl bg-black/10"
                    style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.5)' }}
                  >
                    1. Fotózd le a papírt!
                  </span>
                </div>
                <div className="absolute bottom-4 inset-x-0 z-20 flex flex-col items-center gap-3">
                  {/* Shutter button */}
                  <button
                    onClick={() => { window.gtag?.('event', 'capture_photo', { event_category: 'camera' }); handleCapture(); }}
                    aria-label="Fotó"
                    className="relative w-16 h-16 active:scale-90 transition"
                  >
                    {/* Red ring — offset left & up */}
                    <div className="absolute inset-0 rounded-full border-[3px] border-red-500 opacity-80" style={{ transform: 'translate(-2px, -1.5px)' }} />
                    {/* Green ring — offset right & down */}
                    <div className="absolute inset-0 rounded-full border-[3px] border-green-500 opacity-80" style={{ transform: 'translate(2px, 1.5px)' }} />
                    {/* White main ring */}
                    <div className="absolute inset-0 rounded-full border-[3px] border-white bg-white/10 shadow-lg" />
                    {/* Inner circle with same glitch */}
                    <div className="absolute inset-[5px] rounded-full border-2 border-red-500/60" style={{ transform: 'translate(-2px, -1.5px)' }} />
                    <div className="absolute inset-[5px] rounded-full border-2 border-green-500/60" style={{ transform: 'translate(2px, 1.5px)' }} />
                    <div className="absolute inset-[5px] rounded-full border-2 border-white/60" />
                    {/* Camera icon */}
                    <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto w-7 h-7 text-white drop-shadow" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </button>

                  {/* Small function buttons row */}
                  <div className="flex items-center gap-4">
                    {/* Switch camera — mobile only */}
                    {isMobile && (
                      <button
                        onClick={() => { window.gtag?.('event', 'switch_camera', { event_category: 'camera', value: facingMode === 'environment' ? 'user' : 'environment' }); switchCamera(); setMirrored(facingMode === 'environment'); }}
                        aria-label="Kamera váltás"
                        className="w-10 h-10 rounded-full bg-zinc-800/70 backdrop-blur border border-zinc-700/40 flex items-center justify-center active:scale-90 transition"
                      >
                        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 16v4a2 2 0 0 1-2 2h-4" />
                          <polyline points="14 22 20 16 20 22" />
                          <path d="M4 8V4a2 2 0 0 1 2-2h4" />
                          <polyline points="10 2 4 8 4 2" />
                          <rect x="2" y="6" width="8" height="8" rx="1" />
                          <rect x="14" y="10" width="8" height="8" rx="1" />
                        </svg>
                      </button>
                    )}

                    {/* Mirror button */}
                    <button
                      onClick={() => { window.gtag?.('event', 'toggle_mirror', { event_category: 'camera', value: mirrored ? 'off' : 'on' }); setMirrored(m => !m); }}
                      aria-label="Tükrözés"
                      className={`w-10 h-10 rounded-full backdrop-blur border flex items-center justify-center active:scale-90 transition ${mirrored ? 'bg-white/20 border-white/50' : 'bg-zinc-800/70 border-zinc-700/40'}`}
                    >
                      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 3v18" />
                        <path d="M8 7l-4 5 4 5" />
                        <path d="M16 7l4 5-4 5" />
                      </svg>
                    </button>

                    {/* Rotate button */}
                    <button
                      onClick={() => { window.gtag?.('event', 'rotate_camera', { event_category: 'camera', value: ((rotation + 90) % 360).toString() }); setRotation(r => (r + 90) % 360); }}
                      aria-label="Forgatás"
                      className={`w-10 h-10 rounded-full backdrop-blur border flex items-center justify-center active:scale-90 transition ${rotation ? 'bg-white/20 border-white/50' : 'bg-zinc-800/70 border-zinc-700/40'}`}
                    >
                      <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 2v6h-6" />
                        <path d="M21 8A9 9 0 0 0 5.64 5.64" />
                        <path d="M3 22v-6h6" />
                        <path d="M3 16a9 9 0 0 0 15.36 2.36" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Editor mode: back button */}
            {isEditor && (
              <button
                onClick={() => { window.gtag?.('event', 'back', { event_category: 'editor' }); handleBack(); }}
                aria-label="Vissza"
                className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800/70 backdrop-blur border border-zinc-700/40 text-zinc-100 hover:bg-zinc-700/80 active:scale-[0.97] transition text-sm font-medium"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Vissza
              </button>
            )}

            {/* Editor mode: instruction text at bottom of canvas */}
            {isEditor && (
              <div className="absolute inset-x-0 bottom-3 flex justify-center pointer-events-none z-10">
                <span
                  className="text-white text-2xl font-semibold text-center px-5 py-2 rounded-xl bg-black/10"
                  style={{ textShadow: '0 2px 8px rgba(0,0,0,0.7), 0 0 2px rgba(0,0,0,0.5)' }}
                >
                  2. Tedd fel az X-et!
                </span>
              </div>
            )}

            {isEditor && isConfigOpen && (
              <div className="absolute inset-x-0 bottom-0 z-10">
                <ControlBar
                  mode="editor"
                  seed={seed}
                  onRegenerate={() => setSeed(randomSeed())}
                  onScaleUp={() => setXScale((s) => Math.min(s + 0.25, 4.0))}
                  onScaleDown={() => setXScale((s) => Math.max(s - 0.25, 0.25))}
                  onThicken={() => setXThickness((t) => Math.min(t + 0.25, 4.0))}
                  onThin={() => setXThickness((t) => Math.max(t - 0.25, 0.25))}
                  onMoreRandom={() => setRandomness((r) => Math.min(r + 0.1, 1.0))}
                  onLessRandom={() => setRandomness((r) => Math.max(r - 0.1, 0.0))}
                  onMoreContrast={() => setContrast((c) => Math.min(c + 0.1, 1.0))}
                  onLessContrast={() => setContrast((c) => Math.max(c - 0.1, 0.0))}
                  generatorType={generatorType}
                  onGeneratorTypeChange={setGeneratorType}
                  xColor={xColor}
                  onColorChange={setXColor}
                  onSave={handleSave}
                  onScreenshot={handleScreenshot}
              onShare={handleShare}
                  onFullscreen={toggleFullscreen}
                  isFullscreen={isFullscreen}
                  isConfigOpen={isConfigOpen}
                  onConfigOpenChange={setIsConfigOpen}
                />
              </div>
            )}
          </div>

          {isEditor && !isConfigOpen && (
            <ControlBar
              mode="editor"
              seed={seed}
              onRegenerate={() => setSeed(randomSeed())}
              onScaleUp={() => setXScale((s) => Math.min(s + 0.25, 4.0))}
              onScaleDown={() => setXScale((s) => Math.max(s - 0.25, 0.25))}
              onThicken={() => setXThickness((t) => Math.min(t + 0.25, 4.0))}
              onThin={() => setXThickness((t) => Math.max(t - 0.25, 0.25))}
              onMoreRandom={() => setRandomness((r) => Math.min(r + 0.15, 1.0))}
              onLessRandom={() => setRandomness((r) => Math.max(r - 0.15, 0.0))}
              onMoreContrast={() => setContrast((c) => Math.min(c + 0.1, 1.0))}
              onLessContrast={() => setContrast((c) => Math.max(c - 0.1, 0.0))}
              generatorType={generatorType}
              onGeneratorTypeChange={setGeneratorType}
              xColor={xColor}
              onColorChange={setXColor}
              onSave={handleSave}
              onScreenshot={handleScreenshot}
              onShare={handleShare}
              onFullscreen={toggleFullscreen}
              isFullscreen={isFullscreen}
              isConfigOpen={isConfigOpen}
              onConfigOpenChange={setIsConfigOpen}
            />
          )}
        </>
      )}
    </>
  );
}
