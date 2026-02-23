/** Generate a filename that resembles a typical phone camera photo. */
function cameraFilename(): string {
  const now = new Date();
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const date = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const time = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
  return `IMG_${date}_${time}.jpg`;
}

/** Detect iOS (Safari/Chrome on iPhone/iPad) where share API saves to Photos */
function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export async function saveBlob(blob: Blob): Promise<void> {
  const filename = cameraFilename();
  const file = new File([blob], filename, { type: 'image/jpeg' });

  // On iOS, share API is the best way to save directly to Photos
  if (isIOS() && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch {
      // User cancelled or share failed, fall through to download
    }
  }

  // Download: saves to Downloads on Android/desktop
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function shareBlob(blob: Blob): Promise<void> {
  const filename = cameraFilename();
  const file = new File([blob], filename, { type: 'image/jpeg' });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
  }
}

export async function captureAndShare(offscreen: HTMLCanvasElement) {
  const blob = await new Promise<Blob | null>((resolve) =>
    offscreen.toBlob(resolve, 'image/jpeg', 0.92),
  );
  if (!blob) return;
  await shareBlob(blob);
}

export async function captureAndSave(offscreen: HTMLCanvasElement) {
  // Use JPEG at high quality — phones save JPEGs, not PNGs
  const blob = await new Promise<Blob | null>((resolve) =>
    offscreen.toBlob(resolve, 'image/jpeg', 0.92),
  );
  if (!blob) return;

  await saveBlob(blob);
}
