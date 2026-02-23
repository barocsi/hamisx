import { useEffect, useRef, useState } from 'react';

export type CameraStatus = 'loading' | 'active' | 'error';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<CameraStatus>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;

    async function start() {
      try {
        // Try environment (rear) camera first
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
      } catch {
        try {
          // Fallback to any camera
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          });
        } catch (err) {
          if (cancelled) return;
          setError(
            err instanceof DOMException && err.name === 'NotAllowedError'
              ? 'Kamera engedély megtagadva. Kérlek engedélyezd a kamera hozzáférést.'
              : 'Nem sikerült elérni a kamerát.',
          );
          setStatus('error');
          return;
        }
      }

      if (cancelled) {
        stream?.getTracks().forEach((t) => t.stop());
        return;
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // play() interrupted by cleanup — safe to ignore
          return;
        }
        if (!cancelled) setStatus('active');
      }
    }

    start();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return { videoRef, status, error };
}
