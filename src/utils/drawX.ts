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
 * Generate a seed-based base color in typical ballpoint blue range.
 */
function seedColor(rand: () => number): [number, number, number] {
  const r = 12 + Math.floor(rand() * 25);
  const g = 25 + Math.floor(rand() * 25);
  const b = 120 + Math.floor(rand() * 36);
  return [r, g, b];
}

/**
 * 1D value noise for smooth correlated wobble along the stroke.
 */
function valueNoise1D(t: number, frequency: number): number {
  const scaledT = t * frequency;
  const i0 = Math.floor(scaledT);
  const i1 = i0 + 1;
  const frac = scaledT - i0;
  const smooth = frac * frac * (3 - 2 * frac);
  const hash = (n: number) => {
    let h = n * 374761393 + 668265263;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  };
  return hash(i0) + smooth * (hash(i1) - hash(i0));
}

/**
 * Multi-octave fractal noise.
 */
function fractalNoise1D(t: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 1;
  let freq = baseFreq;
  let maxAmp = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise1D(t + seed * 7.3, freq) * amp;
    maxAmp += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / maxAmp;
}

/**
 * Draw a single ballpoint pen stroke using stamp-based ink deposition.
 * Realistic texture via overlapping radial gradient stamps with
 * correlated noise, pressure variation, and ballpoint artifacts.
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
  randomness: number,
  contrast: number,
) {
  const steps = 120 + Math.floor(rand() * 60);
  const [br, bg, bb] = baseColor;

  // Per-stroke noise seeds so each stroke has independent wobble
  const noiseOffsetX = rand() * 100;
  const noiseOffsetY = rand() * 100;
  const wobbleFreqX = 2 + rand() * 3;
  const wobbleFreqY = 2 + rand() * 3;
  const wobbleAmp = baseWidth * 0.15 * randomness;

  // Pressure envelope: heavy start (landing), taper at end (lift-off)
  const pressureCurve = (t: number): number => {
    const attack = Math.min(1, t * 8);
    const release = 1 - Math.pow(t, 2.5) * 0.4;
    const midVar = 1 + fractalNoise1D(t, 3, 2, noiseOffsetX) * 0.15 * randomness;
    return Math.max(0.1, attack * release * midVar);
  };

  // Skip/grain — simulates paper texture resistance
  const skipNoise = (t: number): number => {
    return 1 - Math.max(0, fractalNoise1D(t, 15, 3, noiseOffsetY) * 0.3 * randomness);
  };

  // Main stamp pass
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const pathX = bezierPoint(x0, cp1x, cp2x, x1, t);
    const pathY = bezierPoint(y0, cp1y, cp2y, y1, t);

    const wobbleX = fractalNoise1D(t, wobbleFreqX, 3, noiseOffsetX) * wobbleAmp;
    const wobbleY = fractalNoise1D(t, wobbleFreqY, 3, noiseOffsetY) * wobbleAmp;

    const px = pathX + wobbleX;
    const py = pathY + wobbleY;

    const pressure = pressureCurve(t);
    const skip = skipNoise(t);
    const stampAlpha = (0.18 + contrast * 0.15) * pressure * skip;
    if (stampAlpha < 0.01) continue;

    const stampRadius = baseWidth * pressure * (0.8 + rand() * 0.3);
    const cDarken = 1 - contrast * 0.5;
    const cr = Math.floor((br + (rand() - 0.5) * 10 * randomness) * cDarken);
    const cg = Math.floor((bg + (rand() - 0.5) * 10 * randomness) * cDarken);
    const cb = Math.floor((bb + (rand() - 0.5) * 10 * randomness) * cDarken);

    const grad = ctx.createRadialGradient(px, py, 0, px, py, stampRadius);
    grad.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${stampAlpha * 1.4})`);
    grad.addColorStop(0.5, `rgba(${cr}, ${cg}, ${cb}, ${stampAlpha * 0.8})`);
    grad.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(px - stampRadius, py - stampRadius, stampRadius * 2, stampRadius * 2);
  }

  // Striation pass: thin longitudinal streaks from rolling ball
  const striationCount = 3 + Math.floor(rand() * 4);
  for (let s = 0; s < striationCount; s++) {
    const striationSteps = Math.floor(steps * (0.3 + rand() * 0.5));
    const startT = rand() * 0.7;
    const striationOffset = (rand() - 0.5) * baseWidth * 0.4;

    for (let i = 0; i < striationSteps; i++) {
      const t = startT + (i / striationSteps) * 0.3;
      if (t > 1) break;

      const pathX = bezierPoint(x0, cp1x, cp2x, x1, t);
      const pathY = bezierPoint(y0, cp1y, cp2y, y1, t);
      const wobbleX = fractalNoise1D(t, wobbleFreqX, 3, noiseOffsetX) * wobbleAmp;
      const wobbleY = fractalNoise1D(t, wobbleFreqY, 3, noiseOffsetY) * wobbleAmp;

      const dt = Math.min(1, t + 0.01);
      const dx = bezierPoint(x0, cp1x, cp2x, x1, dt) - pathX;
      const dy = bezierPoint(y0, cp1y, cp2y, y1, dt) - pathY;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      const px = pathX + wobbleX + nx * striationOffset;
      const py = pathY + wobbleY + ny * striationOffset;

      const pressure = pressureCurve(t);
      const striationAlpha = (0.08 + contrast * 0.06) * pressure;
      const striationRadius = baseWidth * 0.15;
      const cDarken = 1 - contrast * 0.55;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, striationRadius);
      grad.addColorStop(0, `rgba(${Math.floor(br * cDarken)}, ${Math.floor(bg * cDarken)}, ${Math.floor(bb * cDarken)}, ${striationAlpha})`);
      grad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(px - striationRadius, py - striationRadius, striationRadius * 2, striationRadius * 2);
    }
  }

  // Lift-off tail: subtle thin fade at end
  for (let i = 0; i < 6; i++) {
    const t = 1 - (i / 6) * 0.04;
    if (t < 0) break;
    const pathX = bezierPoint(x0, cp1x, cp2x, x1, t);
    const pathY = bezierPoint(y0, cp1y, cp2y, y1, t);
    const wobbleX = fractalNoise1D(t, wobbleFreqX, 3, noiseOffsetX) * wobbleAmp;
    const wobbleY = fractalNoise1D(t, wobbleFreqY, 3, noiseOffsetY) * wobbleAmp;
    const px = pathX + wobbleX;
    const py = pathY + wobbleY;
    const tailAlpha = (0.08 + contrast * 0.06) * (i / 6);
    const tailRadius = baseWidth * 0.25 * (1 - i / 6);
    const cDarken = 1 - contrast * 0.5;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, tailRadius);
    grad.addColorStop(0, `rgba(${Math.floor(br * cDarken)}, ${Math.floor(bg * cDarken)}, ${Math.floor(bb * cDarken)}, ${tailAlpha})`);
    grad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(px - tailRadius, py - tailRadius, tailRadius * 2, tailRadius * 2);
  }
}

export function drawX(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  seed: number,
  thickness: number = 1.0,
  randomness: number = 0.0,
  contrast: number = 0.2,
) {
  const rand = mulberry32(seed);
  const half = size / 2;

  const baseColor = seedColor(rand);

  // Rotation: ±5° at randomness=0, up to ±20° at randomness=1
  const rotRange = 0.087 + randomness * 0.262;
  const rotation = (rand() - 0.5) * rotRange;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  const baseWidth = (size * 0.05 + rand() * size * 0.03 * randomness) * thickness;

  // Two strokes of the X — each independently decides its own direction
  for (let i = 0; i < 2; i++) {
    const sign = i === 0 ? 1 : -1;

    let ax = -half + rand() * size * 0.06 * randomness;
    let ay = sign * (-half + rand() * size * 0.06 * randomness);
    let bx = half - rand() * size * 0.06 * randomness;
    let by = sign * (half - rand() * size * 0.06 * randomness);

    const bowAmount = size * (0.3 + randomness * 0.55);
    let c1x = -half * 0.33 + (rand() - 0.5) * bowAmount;
    let c1y = sign * (-half * 0.33) + (rand() - 0.5) * bowAmount;
    let c2x = half * 0.33 + (rand() - 0.5) * bowAmount;
    let c2y = sign * (half * 0.33) + (rand() - 0.5) * bowAmount;

    // Randomly flip stroke direction so the landing-blot end is not always the same corner
    if (rand() > 0.5) {
      // swap start ↔ end and control points so pressure envelope applies from the other end
      [ax, bx] = [bx, ax];
      [ay, by] = [by, ay];
      [c1x, c2x] = [c2x, c1x];
      [c1y, c2y] = [c2y, c1y];
    }

    drawPenStroke(ctx, rand, baseColor, ax, ay, c1x, c1y, c2x, c2y, bx, by, baseWidth, randomness, contrast);
  }

  // Intersection pooling: subtle extra ink density at the cross
  const poolSize = baseWidth * (1.2 + rand() * 0.4);
  const poolX = (rand() - 0.5) * baseWidth * 0.3 * randomness;
  const poolY = (rand() - 0.5) * baseWidth * 0.3 * randomness;
  const poolGrad = ctx.createRadialGradient(poolX, poolY, 0, poolX, poolY, poolSize);
  const [br, bg, bb] = baseColor;
  const poolDarken = 1 - contrast * 0.7;
  poolGrad.addColorStop(0, `rgba(${Math.floor(br * poolDarken)}, ${Math.floor(bg * poolDarken)}, ${Math.floor(bb * poolDarken)}, ${0.18 + contrast * 0.15})`);
  poolGrad.addColorStop(0.5, `rgba(${Math.floor(br * poolDarken)}, ${Math.floor(bg * poolDarken)}, ${Math.floor(bb * poolDarken)}, ${0.08 + contrast * 0.08})`);
  poolGrad.addColorStop(1, `rgba(${br}, ${bg}, ${bb}, 0)`);
  ctx.fillStyle = poolGrad;
  ctx.fillRect(poolX - poolSize, poolY - poolSize, poolSize * 2, poolSize * 2);

  ctx.restore();
}
