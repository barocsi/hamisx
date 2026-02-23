/** Mulberry32 seeded PRNG — returns a function that produces 0..1 floats */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed(): number {
  return 1000 + Math.floor(Math.random() * 9000);
}

function bezierPoint(
  p0: number, p1: number, p2: number, p3: number, t: number,
): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/**
 * Generate a seed-based base color in the blue-cyan range.
 * Returns [r, g, b] where the hue is randomized per seed.
 */
function seedColor(rand: () => number): [number, number, number] {
  // Base: blue-cyan pen ink — hue wanders between ~200° and ~230°
  const r = 5 + Math.floor(rand() * 25);        // 5–30
  const g = 40 + Math.floor(rand() * 60);        // 40–100  (cyan push)
  const b = 140 + Math.floor(rand() * 50);       // 140–190
  return [r, g, b];
}

/**
 * Draw a single pen stroke with non-uniform thickness and internal color noise.
 * Perpendicular gradient fill makes strokes darker in the center, lighter at edges.
 */
function drawPenStroke(
  ctx: CanvasRenderingContext2D,
  rand: () => number,
  baseColor: [number, number, number],
  x0: number, y0: number,
  cp1x: number, cp1y: number,
  cp2x: number, cp2y: number,
  x1: number, y1: number,
  baseWidth: number,
  damp: number,
  contrast: number,
) {
  const steps = 60 + Math.floor(rand() * 30);

  // Pre-compute pressure curve: non-uniform thickness
  // Heavier toward start (pen lands), lighter at end (pen lifts)
  const pressures: number[] = [];
  // Low-frequency wave for organic thickness variation
  const waveFreq = 1.5 + rand() * 2;
  const wavePhase = rand() * Math.PI * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Envelope: ramp up fast, taper off at end
    const envelope = Math.min(1, t * 5) * (1 - t * t * 0.3);
    // Low-frequency wobble for natural thickness variation
    const wave = Math.sin(t * Math.PI * waveFreq + wavePhase) * 0.12 * damp;
    // Tiny high-freq jitter
    const micro = (rand() - 0.5) * 0.06 * damp;
    pressures.push(Math.max(0.3, Math.min(1.0, envelope + wave + micro)));
  }

  const [br, bg, bb] = baseColor;

  // Main stroke: overlapping short segments with perpendicular gradient
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;

    const px0 = bezierPoint(x0, cp1x, cp2x, x1, t0);
    const py0 = bezierPoint(y0, cp1y, cp2y, y1, t0);
    const px1 = bezierPoint(x0, cp1x, cp2x, x1, t1);
    const py1 = bezierPoint(y0, cp1y, cp2y, y1, t1);

    // Very subtle perpendicular jitter (hand wobble, not noise)
    const dx = px1 - px0;
    const dy = py1 - py0;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const jitter = (rand() - 0.5) * baseWidth * 0.08 * damp;

    const w = baseWidth * pressures[i];

    // Internal color noise: subtle per-segment variation
    // Contrast darkens RGB and boosts alpha
    const cDarken = 1 - contrast * 0.6; // at contrast=1, RGB × 0.4
    const cr = Math.floor((br + Math.floor((rand() - 0.5) * 16 * damp)) * cDarken);
    const cg = Math.floor((bg + Math.floor((rand() - 0.5) * 20 * damp)) * cDarken);
    const cb = Math.floor((bb + Math.floor((rand() - 0.5) * 16 * damp)) * cDarken);
    const alpha = Math.min(1.0, (0.7 + rand() * 0.2 * damp) + contrast * 0.3);

    // Perpendicular gradient: darker center, lighter edges
    const midX = (px0 + px1) / 2 + nx * jitter;
    const midY = (py0 + py1) / 2 + ny * jitter;
    const halfW = w / 2;
    const grad = ctx.createLinearGradient(
      midX - nx * halfW, midY - ny * halfW,
      midX + nx * halfW, midY + ny * halfW,
    );
    const edgeAlpha = alpha * 0.3;
    grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${edgeAlpha})`);
    grad.addColorStop(0.5, `rgba(${cr}, ${cg}, ${cb}, ${alpha})`);
    grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, ${edgeAlpha})`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(px0 + nx * jitter, py0 + ny * jitter);
    ctx.lineTo(px1 + nx * jitter, py1 + ny * jitter);
    ctx.stroke();
  }

  // Second pass: thinner center-line for ink density buildup (flat color)
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const px0 = bezierPoint(x0, cp1x, cp2x, x1, t0);
    const py0 = bezierPoint(y0, cp1y, cp2y, y1, t0);
    const px1 = bezierPoint(x0, cp1x, cp2x, x1, t1);
    const py1 = bezierPoint(y0, cp1y, cp2y, y1, t1);

    const w = baseWidth * pressures[i] * 0.35;
    const cDarken2 = 1 - contrast * 0.6;
    const cr = Math.floor((br - 5) * cDarken2);
    const cg = Math.floor((bg - 10) * cDarken2);
    const cb = Math.floor((bb + 10) * cDarken2);
    const alpha = Math.min(1.0, (0.25 + rand() * 0.15) + contrast * 0.25);

    ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha})`;
    ctx.lineWidth = w;

    ctx.beginPath();
    ctx.moveTo(px0, py0);
    ctx.lineTo(px1, py1);
    ctx.stroke();
  }
}

export function drawX(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  seed: number,
  thickness: number = 1.0,
  uniformity: number = 0.0,
  contrast: number = 0.0,
) {
  const rand = mulberry32(seed);
  const half = size / 2;
  const damp = 1 - uniformity;

  // Seed-based overall color
  const baseColor = seedColor(rand);

  // Rotation: ±5° at uniformity=0, up to ±15° at uniformity=1
  const rotRange = 0.174 + uniformity * 0.35; // ~10° to ~30° full range
  const rotation = (rand() - 0.5) * rotRange;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  const baseWidth = (size * 0.05 + rand() * size * 0.03 * damp) * thickness;

  // Two strokes of the X
  for (let i = 0; i < 2; i++) {
    const sign = i === 0 ? 1 : -1;

    const startX = -half + rand() * size * 0.06 * damp;
    const startY = sign * (-half + rand() * size * 0.06 * damp);
    const endX = half - rand() * size * 0.06 * damp;
    const endY = sign * (half - rand() * size * 0.06 * damp);

    const bowAmount = size * (0.08 + uniformity * 0.25);
    const cp1x = -half * 0.33 + (rand() - 0.5) * bowAmount;
    const cp1y = sign * (-half * 0.33) + (rand() - 0.5) * bowAmount;
    const cp2x = half * 0.33 + (rand() - 0.5) * bowAmount;
    const cp2y = sign * (half * 0.33) + (rand() - 0.5) * bowAmount;

    drawPenStroke(ctx, rand, baseColor, startX, startY, cp1x, cp1y, cp2x, cp2y, endX, endY, baseWidth, damp, contrast);
  }

  ctx.restore();
}
