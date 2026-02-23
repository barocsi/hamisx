import { useEffect, useRef, useState } from 'react';

export type CameraStatus = 'loading' | 'active' | 'error';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<CameraStatus>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function start() {
      try {
        // Try environment (rear) camera first
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch {
        try {
          // Fallback to any camera
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } catch (err) {
          setError(
            err instanceof DOMException && err.name === 'NotAllowedError'
              ? 'Camera permission denied. Please allow camera access.'
              : 'Unable to access camera.',
          );
          setStatus('error');
          return;
        }
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setStatus('active');
      }
    }

    start();

    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return { videoRef, status, error };
}
