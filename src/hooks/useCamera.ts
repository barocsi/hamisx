import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus = 'loading' | 'active' | 'error';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<CameraStatus>('loading');
  const [error, setError] = useState<string>('');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      // Stop previous stream
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;

      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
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

      streamRef.current = stream;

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
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [facingMode]);

  const switchCamera = useCallback(() => {
    setFacingMode((m) => (m === 'environment' ? 'user' : 'environment'));
  }, []);

  return { videoRef, status, error, facingMode, switchCamera };
}
