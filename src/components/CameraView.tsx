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
  const [uniformity, setUniformity] = useState(0.0);
  const [contrast, setContrast] = useState(0.3);
  const [xPos, setXPos] = useState<{ x: number; y: number } | null>(null);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen();

  // Keep parent informed about fullscreen state
  useEffect(() => {
    hideChrome(isFullscreen);
  }, [isFullscreen, hideChrome]);

  // Create offscreen canvas once
  useEffect(() => {
    offscreenRef.current = document.createElement('canvas');
  }, []);

  // Render loop
  useEffect(() => {
    if (status !== 'active') return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const offscreen = offscreenRef.current;
    if (!video || !canvas || !offscreen) return;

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

      // 2. Draw X overlay on offscreen
      const xSize = Math.min(vw, vh) * 0.05 * xScale;
      const xx = xPos ? xPos.x : vw / 2;
      const xy = xPos ? xPos.y : vh / 2;
      drawX(offCtx, xx, xy, xSize, seed, xThickness, uniformity, contrast);

      // 3. Copy offscreen to visible
      dispCtx.drawImage(offscreen!, 0, 0);

      // 4. Draw magnifier on visible (reads from offscreen)
      const fx = focusPoint ? focusPoint.x : vw / 2;
      const fy = focusPoint ? focusPoint.y : vh / 2;
      drawMagnifier(dispCtx, offscreen!, fx, fy, vw);

      rafRef.current = requestAnimationFrame(render);
    }

    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, [status, seed, xScale, xThickness, uniformity, contrast, xPos, focusPoint, videoRef]);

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
      isDraggingRef.current = true;
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
      setXPos(pt);
      setFocusPoint(pt);
    },
    [screenToCanvas],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!isDraggingRef.current) return;
      const pt = screenToCanvas(e);
      if (!pt) return;
      setXPos(pt);
      setFocusPoint(pt);
    },
    [screenToCanvas],
  );

  const handlePointerUp = useCallback(() => {
    isDraggingRef.current = false;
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
          <div className="text-zinc-400 text-sm animate-pulse">Starting camera...</div>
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
          </div>
          <ControlBar
            seed={seed}
            onRegenerate={() => setSeed(randomSeed())}
            onScaleUp={() => setXScale((s) => Math.min(s + 0.25, 4.0))}
            onScaleDown={() => setXScale((s) => Math.max(s - 0.25, 0.25))}
            onThicken={() => setXThickness((t) => Math.min(t + 0.25, 4.0))}
            onThin={() => setXThickness((t) => Math.max(t - 0.25, 0.25))}
            onMoreUniform={() => setUniformity((u) => Math.min(u + 0.1, 1.0))}
            onLessUniform={() => setUniformity((u) => Math.max(u - 0.1, 0.0))}
            onMoreContrast={() => setContrast((c) => Math.min(c + 0.1, 1.0))}
            onLessContrast={() => setContrast((c) => Math.max(c - 0.1, 0.0))}
            onSave={handleSave}
            onFullscreen={toggleFullscreen}
            isFullscreen={isFullscreen}
          />
        </>
      )}
    </>
  );
}
