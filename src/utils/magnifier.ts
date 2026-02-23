export const MAGNIFIER_CONFIG = {
  zoom: 3,
  radius: 260,
} as const;

export function drawMagnifier(
  displayCtx: CanvasRenderingContext2D,
  offscreen: HTMLCanvasElement,
  focusX: number,
  focusY: number,
  canvasWidth: number,
) {
  const { zoom: ZOOM, radius: RADIUS } = MAGNIFIER_CONFIG;
  const magCenterX = canvasWidth - RADIUS - 16;
  const magCenterY = RADIUS + 16;

  // Source region from offscreen (centered on focus point)
  const srcSize = RADIUS * 2 / ZOOM;
  const sx = focusX - srcSize / 2;
  const sy = focusY - srcSize / 2;

  displayCtx.save();

  // Clip to circle
  displayCtx.beginPath();
  displayCtx.arc(magCenterX, magCenterY, RADIUS, 0, Math.PI * 2);
  displayCtx.clip();

  // Draw zoomed portion
  displayCtx.drawImage(
    offscreen,
    sx, sy, srcSize, srcSize,
    magCenterX - RADIUS, magCenterY - RADIUS, RADIUS * 2, RADIUS * 2,
  );

  displayCtx.restore();

  // Draw border
  displayCtx.beginPath();
  displayCtx.arc(magCenterX, magCenterY, RADIUS, 0, Math.PI * 2);
  displayCtx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  displayCtx.lineWidth = Math.max(2, RADIUS * 0.014);
  displayCtx.stroke();

  // Crosshair
  const crossLen = Math.max(8, RADIUS * 0.043);
  displayCtx.beginPath();
  displayCtx.moveTo(magCenterX - crossLen, magCenterY);
  displayCtx.lineTo(magCenterX + crossLen, magCenterY);
  displayCtx.moveTo(magCenterX, magCenterY - crossLen);
  displayCtx.lineTo(magCenterX, magCenterY + crossLen);
  displayCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  displayCtx.lineWidth = Math.max(1, RADIUS * 0.007);
  displayCtx.stroke();
}
