export type BeeTrajectoryPreset = 'meadow-drift' | 'direct-forage' | 'lazy-hover';

export interface BeeTrajectoryPresetMeta {
  id: BeeTrajectoryPreset;
  label: string;
  description: string;
}

export const BEE_TRAJECTORY_PRESETS: BeeTrajectoryPresetMeta[] = [
  {
    id: 'meadow-drift',
    label: 'Meadow Drift',
    description: 'Graceful botanical arcs with gentle garden sway.',
  },
  {
    id: 'direct-forage',
    label: 'Direct Forage',
    description: 'Swift, focused routes straight between blossoms.',
  },
  {
    id: 'lazy-hover',
    label: 'Lazy Hover',
    description: 'Dreamy figure-8 drifting and unhurried lingering.',
  },
];

export interface BeeSplineAnchor {
  xPercent: number;
  yPercent: number;
  scale?: number;
}

export interface BeeFlightProfile {
  id: string;
  size: number;
  baseOpacity: number;
  duration: number;
  startOffset: number;
  mobileVisible: boolean;
  anchors: BeeSplineAnchor[];
}

export interface SampledFlightPose {
  x: number;
  y: number;
  facingLeft: boolean;
  tiltDeg: number;
  scale: number;
}

const MEADOW_DRIFT_ANCHORS: Record<string, BeeSplineAnchor[]> = {
  'nectar-scout': [
    { xPercent: 5, yPercent: 18, scale: 0.95 },
    { xPercent: 18, yPercent: 11, scale: 1.02 },
    { xPercent: 82, yPercent: 12, scale: 0.96 },
    { xPercent: 94, yPercent: 28, scale: 1.04 },
    { xPercent: 89, yPercent: 62, scale: 0.94 },
    { xPercent: 93, yPercent: 84, scale: 0.98 },
    { xPercent: 76, yPercent: 91, scale: 0.92 },
    { xPercent: 16, yPercent: 86, scale: 0.96 },
    { xPercent: 4, yPercent: 58, scale: 1.02 },
    { xPercent: 9, yPercent: 36, scale: 0.94 },
  ],
  'canopy-forager': [
    { xPercent: 93, yPercent: 20, scale: 0.92 },
    { xPercent: 84, yPercent: 42, scale: 1.0 },
    { xPercent: 92, yPercent: 70, scale: 0.94 },
    { xPercent: 64, yPercent: 90, scale: 0.98 },
    { xPercent: 24, yPercent: 91, scale: 0.9 },
    { xPercent: 6, yPercent: 74, scale: 0.96 },
    { xPercent: 12, yPercent: 46, scale: 1.02 },
    { xPercent: 6, yPercent: 22, scale: 0.92 },
    { xPercent: 34, yPercent: 10, scale: 0.95 },
    { xPercent: 72, yPercent: 11, scale: 0.98 },
  ],
};

const DIRECT_FORAGE_ANCHORS: Record<string, BeeSplineAnchor[]> = {
  'nectar-scout': [
    { xPercent: 6, yPercent: 16, scale: 0.94 },
    { xPercent: 34, yPercent: 13, scale: 0.98 },
    { xPercent: 68, yPercent: 14, scale: 1.0 },
    { xPercent: 93, yPercent: 19, scale: 1.02 },
    { xPercent: 93, yPercent: 52, scale: 0.98 },
    { xPercent: 92, yPercent: 86, scale: 0.96 },
    { xPercent: 62, yPercent: 89, scale: 0.94 },
    { xPercent: 26, yPercent: 88, scale: 0.96 },
    { xPercent: 6, yPercent: 78, scale: 0.98 },
    { xPercent: 6, yPercent: 44, scale: 0.96 },
  ],
  'canopy-forager': [
    { xPercent: 92, yPercent: 15, scale: 0.92 },
    { xPercent: 92, yPercent: 48, scale: 0.96 },
    { xPercent: 91, yPercent: 82, scale: 0.98 },
    { xPercent: 62, yPercent: 88, scale: 0.96 },
    { xPercent: 28, yPercent: 89, scale: 0.92 },
    { xPercent: 7, yPercent: 82, scale: 0.94 },
    { xPercent: 7, yPercent: 48, scale: 0.98 },
    { xPercent: 8, yPercent: 16, scale: 0.94 },
    { xPercent: 38, yPercent: 12, scale: 0.96 },
    { xPercent: 70, yPercent: 12, scale: 0.95 },
  ],
};

const LAZY_HOVER_ANCHORS: Record<string, BeeSplineAnchor[]> = {
  'nectar-scout': [
    { xPercent: 8, yPercent: 24, scale: 0.96 },
    { xPercent: 16, yPercent: 15, scale: 1.06 },
    { xPercent: 24, yPercent: 28, scale: 1.0 },
    { xPercent: 74, yPercent: 17, scale: 1.02 },
    { xPercent: 91, yPercent: 32, scale: 1.06 },
    { xPercent: 82, yPercent: 52, scale: 0.98 },
    { xPercent: 90, yPercent: 78, scale: 1.02 },
    { xPercent: 68, yPercent: 86, scale: 0.94 },
    { xPercent: 20, yPercent: 82, scale: 1.0 },
    { xPercent: 12, yPercent: 52, scale: 1.04 },
  ],
  'canopy-forager': [
    { xPercent: 88, yPercent: 26, scale: 0.96 },
    { xPercent: 78, yPercent: 44, scale: 1.04 },
    { xPercent: 90, yPercent: 64, scale: 0.98 },
    { xPercent: 72, yPercent: 84, scale: 1.02 },
    { xPercent: 32, yPercent: 85, scale: 0.94 },
    { xPercent: 11, yPercent: 68, scale: 1.02 },
    { xPercent: 19, yPercent: 48, scale: 1.05 },
    { xPercent: 9, yPercent: 28, scale: 0.96 },
    { xPercent: 28, yPercent: 14, scale: 0.98 },
    { xPercent: 68, yPercent: 16, scale: 1.02 },
  ],
};

export const GLOBAL_BEE_PRESET_ANCHORS: Record<
  BeeTrajectoryPreset,
  Record<string, BeeSplineAnchor[]>
> = {
  'meadow-drift': MEADOW_DRIFT_ANCHORS,
  'direct-forage': DIRECT_FORAGE_ANCHORS,
  'lazy-hover': LAZY_HOVER_ANCHORS,
};

/**
 * Closed-loop peripheral botanical pollination splines.
 * Points wrap seamlessly from last -> first so bees always fly forward along curves
 * and keep center reading/product columns clean and readable.
 */
export const GLOBAL_BEE_PROFILES: BeeFlightProfile[] = [
  {
    id: 'nectar-scout',
    size: 58,
    baseOpacity: 0.94,
    duration: 24,
    startOffset: 0.05,
    mobileVisible: true,
    anchors: MEADOW_DRIFT_ANCHORS['nectar-scout'],
  },
  {
    id: 'canopy-forager',
    size: 46,
    baseOpacity: 0.84,
    duration: 29,
    startOffset: 0.48,
    mobileVisible: false,
    anchors: MEADOW_DRIFT_ANCHORS['canopy-forager'],
  },
];

export function getAnchorsForPreset(
  profileId: string,
  preset: BeeTrajectoryPreset,
  fallback: BeeSplineAnchor[]
): BeeSplineAnchor[] {
  return GLOBAL_BEE_PRESET_ANCHORS[preset]?.[profileId] ?? fallback;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

/**
 * Evaluates a point (in pixels) on a smooth closed Catmull-Rom loop for normalized t in [0, 1).
 */
export function sampleSplinePoint(
  anchors: BeeSplineAnchor[],
  t: number,
  width: number,
  height: number
): { x: number; y: number; scale: number } {
  const count = anchors.length;
  const wrapped = ((t % 1) + 1) % 1;
  const scaled = wrapped * count;
  const idx = Math.floor(scaled);
  const localT = scaled - idx;

  const p0 = anchors[(idx - 1 + count) % count];
  const p1 = anchors[idx % count];
  const p2 = anchors[(idx + 1) % count];
  const p3 = anchors[(idx + 2) % count];

  const xPct = catmullRom(p0.xPercent, p1.xPercent, p2.xPercent, p3.xPercent, localT);
  const yPct = catmullRom(p0.yPercent, p1.yPercent, p2.yPercent, p3.yPercent, localT);
  const s1 = p1.scale ?? 1;
  const s2 = p2.scale ?? 1;

  return {
    x: (xPct / 100) * width,
    y: (yPct / 100) * height,
    scale: s1 + (s2 - s1) * localT,
  };
}

/**
 * Computes forward-facing orientation and pitch banking from curve velocity.
 * Prevents bees from ever flying upside-down or backward in reverse.
 */
export function sampleBeePose(
  anchors: BeeSplineAnchor[],
  t: number,
  width: number,
  height: number
): SampledFlightPose {
  const eps = 0.0025;
  const curr = sampleSplinePoint(anchors, t, width, height);
  const next = sampleSplinePoint(anchors, t + eps, width, height);

  const dx = next.x - curr.x;
  const dy = next.y - curr.y;
  const facingLeft = dx < -0.05;

  const horizontalMag = Math.max(Math.abs(dx), 0.25);
  const rawPitch = (Math.atan2(dy, horizontalMag) * 180) / Math.PI;
  const tiltDeg = Math.max(-28, Math.min(28, rawPitch));

  return {
    x: curr.x,
    y: curr.y,
    facingLeft,
    tiltDeg,
    scale: curr.scale,
  };
}

/**
 * Builds a short SVG path string trailing behind the bee over the last `span` of progress.
 */
export function buildTrailingWakeSvgPath(
  anchors: BeeSplineAnchor[],
  t: number,
  width: number,
  height: number,
  span = 0.075,
  segments = 14
): { d: string; motes: Array<{ x: number; y: number; opacity: number; r: number }> } {
  let d = '';
  const motes: Array<{ x: number; y: number; opacity: number; r: number }> = [];

  for (let i = 0; i <= segments; i++) {
    const ratio = i / segments;
    const sampleT = t - span * (1 - ratio);
    const pt = sampleSplinePoint(anchors, sampleT, width, height);
    d += `${i === 0 ? 'M' : ' L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;

    if (i === 3 || i === 7 || i === 11) {
      const fade = ratio * 0.68;
      motes.push({
        x: pt.x,
        y: pt.y + (1 - ratio) * 5,
        opacity: fade,
        r: 1.3 + ratio * 1.1,
      });
    }
  }

  return { d, motes };
}
