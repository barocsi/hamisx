const ZOOM = 3;
const RADIUS = 210;

export function drawMagnifier(
  displayCtx: CanvasRenderingContext2D,
  offscreen: HTMLCanvasElement,
  focusX: number,
  focusY: number,
  canvasWidth: number,
) {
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
  displayCtx.lineWidth = 3;
  displayCtx.stroke();

  // Crosshair
  displayCtx.beginPath();
  displayCtx.moveTo(magCenterX - 9, magCenterY);
  displayCtx.lineTo(magCenterX + 9, magCenterY);
  displayCtx.moveTo(magCenterX, magCenterY - 9);
  displayCtx.lineTo(magCenterX, magCenterY + 9);
  displayCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  displayCtx.lineWidth = 1.5;
  displayCtx.stroke();
}
