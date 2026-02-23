export async function captureAndSave(offscreen: HTMLCanvasElement) {
  const blob = await new Promise<Blob | null>((resolve) =>
    offscreen.toBlob(resolve, 'image/png'),
  );
  if (!blob) return;

  const file = new File([blob], 'hamisx-capture.png', { type: 'image/png' });

  // iOS Safari: no <a download> support, try share API
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch {
      // User cancelled or share failed, fall through to download
    }
  }

  // Standard download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hamisx-capture.png';
  a.click();
  URL.revokeObjectURL(url);
}
