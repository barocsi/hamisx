import { useCallback, useEffect, useRef, useState } from 'react';
import { useCamera } from '../hooks/useCamera';
import { useFullscreen } from '../hooks/useFullscreen';
import { drawX, randomSeed } from '../utils/drawX';
import { drawMagnifier } from '../utils/magnifier';
import { captureAndSave } from '../utils/capture';
import { ControlBar } from './ControlBar';

export function CameraView({ hideChrome }: { hideChrome: (hide: boolean) => void }) {
  const { videoRef, status, error } = useCamera();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);

  const [seed, setSeed] = useState(randomSeed);
  const [xScale, setXScale] = useState(1.0);
  const [xThickness, setXThickness] = useState(1.5);
  const [randomness, setRandomness] = useState(0.0);
  const [contrast, setContrast] = useState(0.5);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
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
  const pulseStateRef = useRef({ count: 0, visible: true, startTime: 0 });

  // Keep parent informed about fullscreen state
  useEffect(() => {
    hideChrome(isFullscreen);
  }, [isFullscreen, hideChrome]);

  // Create offscreen canvases once
  useEffect(() => {
    offscreenRef.current = document.createElement('canvas');
    xCacheRef.current = document.createElement('canvas');
    pulseStateRef.current.startTime = Date.now();
  }, []);

  // Render loop
  useEffect(() => {
    if (status !== 'active') return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const offscreen = offscreenRef.current;
    const xCache = xCacheRef.current;
    if (!video || !canvas || !offscreen || !xCache) return;

    function render() {
      const vw = video!.videoWidth;
      const vh = video!.videoHeight;
      if (vw === 0 || vh === 0) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      // Size canvases to video resolution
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

      // 1. Draw video frame to offscreen
      offCtx.drawImage(video!, 0, 0, vw, vh);

      // 2. Render/cache X overlay at higher resolution
      const xSize = Math.min(vw, vh) * 0.05 * xScale;
      const xParamsKey = `${seed}-${xSize}-${xThickness}-${randomness}-${contrast}`;
      
      if (xCacheParamsRef.current !== xParamsKey) {
        // Re-render X at 3× resolution for quality under magnification
        const oversample = 3;
        const cacheSize = Math.ceil(xSize * 3 * oversample);
        xCache!.width = cacheSize;
        xCache!.height = cacheSize;
        
        const xCtx = xCache!.getContext('2d')!;
        xCtx.clearRect(0, 0, cacheSize, cacheSize);
        
        // Draw at center of cache canvas with oversampling
        drawX(
          xCtx,
          cacheSize / 2,
          cacheSize / 2,
          xSize * oversample,
          seed,
          xThickness,
          randomness,
          contrast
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

      // 3b. Draw drag indicator circle
      if (isDraggingRef.current) {
        dispCtx.save();
        dispCtx.strokeStyle = 'rgba(255,255,255,0.3)';
        dispCtx.lineWidth = 3;
        dispCtx.beginPath();
        dispCtx.arc(xx, xy, xSize * 1.5, 0, Math.PI * 2);
        dispCtx.stroke();
        dispCtx.restore();
      }

      // 4. Draw magnifier on visible (reads from offscreen)
      const fx = focusPoint ? focusPoint.x : vw / 2;
      const fy = focusPoint ? focusPoint.y : vh / 2;
      drawMagnifier(dispCtx, offscreen!, fx, fy, vw);
      
      // 5. Draw pulsing tricolor indicator (6 flashes, rotates, red-white-green stripes)
      const elapsed = Date.now() - pulseStateRef.current.startTime;
      if (elapsed < 3600) {
        const cycleLen = 600; // 400ms on, 200ms off
        const cyclePos = elapsed % cycleLen;
        const showPulse = cyclePos < 400;

        if (showPulse) {
          // Opacity: quick fade in, hold, quick fade out
          const fadeIn  = Math.min(1, cyclePos / 80);
          const fadeOut = Math.min(1, (400 - cyclePos) / 80);
          const opacity = Math.min(fadeIn, fadeOut);

          const pulseRadius = xSize * 2.8;
          const rotation = (elapsed / 1200) * Math.PI * 2; // full spin every 1.2s
          const segAngle = (Math.PI * 2) / 6;
          // Italian tricolor stripes: red-white-green repeating
          const colors = ['#DD1111', '#FFFFFF', '#009B3A', '#DD1111', '#FFFFFF', '#009B3A'];
          const strokeW = Math.max(4, xSize * 0.13);

          dispCtx.save();
          dispCtx.globalAlpha = opacity;
          dispCtx.lineWidth = strokeW;
          dispCtx.lineCap = 'butt';

          for (let i = 0; i < 6; i++) {
            const startAngle = rotation + i * segAngle;
            const endAngle   = startAngle + segAngle * 0.88; // small gap between segments
            dispCtx.strokeStyle = colors[i];
            dispCtx.beginPath();
            dispCtx.arc(xx, xy, pulseRadius, startAngle, endAngle);
            dispCtx.stroke();
          }

          // Hint text below the circle
          const fontSize = Math.max(14, xSize * 0.35);
          dispCtx.font = `600 ${fontSize}px system-ui, sans-serif`;
          dispCtx.textAlign = 'center';
          dispCtx.textBaseline = 'top';
          dispCtx.fillStyle = '#ffffff';
          dispCtx.shadowColor = 'rgba(0,0,0,0.7)';
          dispCtx.shadowBlur = 4;
          dispCtx.fillText('Mozgasd és mentsd le!', xx, xy + pulseRadius + strokeW + fontSize * 0.4);
          dispCtx.shadowBlur = 0;

          dispCtx.restore();
        }
      }

      rafRef.current = requestAnimationFrame(render);
    }

    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [status, seed, xScale, xThickness, randomness, contrast, xPos, focusPoint, videoRef]);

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

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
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
    [screenToCanvas, xPos],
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

  const handleSave = useCallback(() => {
    if (offscreenRef.current) captureAndSave(offscreenRef.current);
  }, []);

  return (
    <>
      {/* Video element is always mounted so the ref is available when the stream arrives */}
      <video ref={videoRef} playsInline muted className="hidden" />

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
            />

            {isConfigOpen && (
              <div className="absolute inset-x-0 bottom-0 z-10">
                <ControlBar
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
                  onSave={handleSave}
                  onFullscreen={toggleFullscreen}
                  isFullscreen={isFullscreen}
                  isConfigOpen={isConfigOpen}
                  onConfigOpenChange={setIsConfigOpen}
                />
              </div>
            )}
          </div>

          {!isConfigOpen && (
            <ControlBar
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
              onSave={handleSave}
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
