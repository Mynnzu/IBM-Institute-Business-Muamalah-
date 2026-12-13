export type ServicePlateIndex = 0 | 1 | 2;

export interface ServicePlateMeta {
  plateIndex: ServicePlateIndex;
  cardIndex: string;
  title: string;
  shortLabel: string;
}

/**
 * Top plate (index 0) = 01 Advisory
 * Middle plate (index 1) = 02 Research
 * Bottom plate (index 2) = 03 Training & Education
 */
export const SERVICE_PLATES: ServicePlateMeta[] = [
  {
    plateIndex: 0,
    cardIndex: '01',
    title: 'Advisory',
    shortLabel: 'Advisory',
  },
  {
    plateIndex: 1,
    cardIndex: '02',
    title: 'Research',
    shortLabel: 'Research',
  },
  {
    plateIndex: 2,
    cardIndex: '03',
    title: 'Training & Education',
    shortLabel: 'Training & Education',
  },
];

export const MAX_DRAG_YAW_RAD = Math.PI / 6; // ±30 degrees

/**
 * Computes the 16 perimeter 2D vertices of an eight-pointed star (Rub el Hizb)
 * formed by the union of two concentric squares of half-side `halfSide`,
 * one axis-aligned and one rotated by 45 degrees.
 */
export function createEightPointStarVertices(
  halfSide = 1.0
): Array<{ x: number; y: number }> {
  const tipRadius = halfSide * Math.SQRT2;
  const notchRadius = halfSide * Math.sqrt(4 - 2 * Math.SQRT2);
  const vertices: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < 16; i += 1) {
    const angle = (i * Math.PI) / 8;
    const radius = i % 2 === 0 ? tipRadius : notchRadius;
    vertices.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    });
  }

  return vertices;
}

export interface PlateLayerSpec {
  plateIndex: ServicePlateIndex;
  halfSide: number;
  depth: number;
  innerHoleRadius: number | null;
  plinthHalfSide: number | null;
  plinthDepth: number;
  anchorRadius: number;
}

/**
 * Stepped Architectural Astrolabe silhouette specs:
 * - Plate 0 (01 Advisory): slimmer crown with central octagonal aperture
 * - Plate 1 (02 Research): balanced solid core plate
 * - Plate 2 (03 Training & Education): wider base plate with stepped lower plinth
 */
export const PLATE_LAYER_SPECS: readonly PlateLayerSpec[] = [
  {
    plateIndex: 0,
    halfSide: 0.72,
    depth: 0.125,
    innerHoleRadius: 0.29,
    plinthHalfSide: null,
    plinthDepth: 0,
    anchorRadius: 0.94,
  },
  {
    plateIndex: 1,
    halfSide: 0.84,
    depth: 0.13,
    innerHoleRadius: null,
    plinthHalfSide: null,
    plinthDepth: 0,
    anchorRadius: 1.08,
  },
  {
    plateIndex: 2,
    halfSide: 0.93,
    depth: 0.125,
    innerHoleRadius: null,
    plinthHalfSide: 0.99,
    plinthDepth: 0.048,
    anchorRadius: 1.22,
  },
] as const;

/**
 * Computes 8 regular octagon vertices aligned to the Rub el Hizb's 22.5 deg symmetry.
 * Winding defaults to counter-clockwise; pass `clockwise = true` for Three.js Shape holes.
 */
export function createOctagonVertices(
  radius: number,
  clockwise = false
): Array<{ x: number; y: number }> {
  const vertices: Array<{ x: number; y: number }> = [];
  const offset = Math.PI / 8;
  for (let i = 0; i < 8; i += 1) {
    const idx = clockwise ? 7 - i : i;
    const angle = offset + (idx * Math.PI) / 4;
    vertices.push({
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
    });
  }
  return vertices;
}

export interface AxisLinkSpan {
  active: boolean;
  isMultiLink: boolean;
  minY: number;
  maxY: number;
  centerY: number;
  length: number;
}

/**
 * Computes the highlighted vertical span along the central gold axis spine
 * connecting active plates (e.g. audience selector pairs) or accenting a single active plate.
 */
export function computeActiveAxisSpan(
  highlightedPlates: ServicePlateIndex[],
  plateYs: [number, number, number]
): AxisLinkSpan {
  if (highlightedPlates.length === 0) {
    return { active: false, isMultiLink: false, minY: 0, maxY: 0, centerY: 0, length: 0 };
  }

  const activeYs = highlightedPlates.map((idx) => plateYs[idx]);
  if (highlightedPlates.length >= 2) {
    const minY = Math.min(...activeYs);
    const maxY = Math.max(...activeYs);
    const length = Math.max(0.16, maxY - minY);
    return {
      active: true,
      isMultiLink: true,
      minY,
      maxY,
      centerY: (minY + maxY) / 2,
      length,
    };
  }

  const y = activeYs[0];
  const halfCollar = 0.13;
  return {
    active: true,
    isMultiLink: false,
    minY: y - halfCollar,
    maxY: y + halfCollar,
    centerY: y,
    length: halfCollar * 2,
  };
}

/**
 * Computes camera position for subtle top-down inspection tilt when a plate is active,
 * giving a clearer view of the engraved top-face geometry without shifting page layout.
 */
export function computeCameraTarget(
  hasHighlight: boolean,
  isCompactWidth: boolean
): { y: number; z: number } {
  const baseY = isCompactWidth ? 2.32 : 2.2;
  const baseZ = isCompactWidth ? 4.95 : 4.68;
  if (!hasHighlight) {
    return { y: baseY, z: baseZ };
  }
  return {
    y: baseY + 0.42,
    z: baseZ - 0.16,
  };
}


/**
 * Computes target vertical Y positions for the 3 stacked star plates
 * (0 = Top/Advisory, 1 = Middle/Research, 2 = Bottom/Training & Education)
 * while maintaining collision-free clearance gaps between adjacent plates.
 */
export function computePlateTargetY(
  active: ServicePlateIndex | ServicePlateIndex[] | null
): [number, number, number] {
  const activeSet = Array.isArray(active)
    ? active
    : active === null
      ? []
      : [active];

  if (activeSet.length === 0) {
    return [0.44, 0.0, -0.44];
  }

  const has0 = activeSet.includes(0);
  const has1 = activeSet.includes(1);
  const has2 = activeSet.includes(2);

  if (has0 && !has1 && !has2) return [0.64, -0.02, -0.46];
  if (!has0 && has1 && !has2) return [0.58, 0.14, -0.48];
  if (!has0 && !has1 && has2) return [0.54, 0.08, -0.32];
  if (has0 && has1 && !has2) return [0.62, 0.16, -0.48];
  if (has0 && !has1 && has2) return [0.62, -0.02, -0.38];
  if (!has0 && has1 && has2) return [0.56, 0.14, -0.32];
  return [0.54, 0.04, -0.36];
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Advances or retreats the 0.8s engraved gold trace progress for a single plate.
 */
export function stepTraceProgress(
  current: number,
  isHighlighted: boolean,
  deltaSec: number,
  instant = false,
  durationSec = 0.8
): number {
  if (instant) {
    return isHighlighted ? 1 : 0;
  }
  const speed = 1 / Math.max(0.1, durationSec);
  if (isHighlighted) {
    return Math.min(1, current + deltaSec * speed);
  }
  return Math.max(0, current - deltaSec * speed * 1.45);
}

export interface ScrollCardBounds {
  index: ServicePlateIndex;
  top: number;
  bottom: number;
}

/**
 * Returns the plate index whose card crosses the vertical midpoint of the viewport,
 * or if the cards stack spans the midpoint within small gaps, the nearest card.
 */
export function findScrollCenteredCardIndex(
  cards: ScrollCardBounds[],
  viewportHeight: number
): ServicePlateIndex | null {
  if (cards.length === 0 || viewportHeight <= 0) return null;
  const midY = viewportHeight / 2;

  for (const card of cards) {
    if (card.top <= midY && card.bottom >= midY) {
      return card.index;
    }
  }

  const minTop = Math.min(...cards.map((c) => c.top));
  const maxBottom = Math.max(...cards.map((c) => c.bottom));
  if (midY < minTop - 24 || midY > maxBottom + 24) {
    return null;
  }

  let best: ScrollCardBounds | null = null;
  let bestDist = Infinity;
  for (const card of cards) {
    const center = (card.top + card.bottom) / 2;
    const dist = Math.abs(center - midY);
    if (dist < bestDist) {
      bestDist = dist;
      best = card;
    }
  }
  return best && bestDist <= 140 ? best.index : null;
}

export function clampDragYaw(radians: number): number {
  return Math.max(-MAX_DRAG_YAW_RAD, Math.min(MAX_DRAG_YAW_RAD, radians));
}

export const MAX_INTERACTIVE_PITCH_RAD = 0.22; // ~12.6 degrees subtle tilt

export function clampPitchTilt(radians: number): number {
  return Math.max(-MAX_INTERACTIVE_PITCH_RAD, Math.min(MAX_INTERACTIVE_PITCH_RAD, radians));
}

export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Semi-implicit Euler second-order spring step with sub-stepping for stability.
 * Gives vertical plate lifts and camera transitions organic physical weight without jitter.
 */
export function stepSpringScalar(
  current: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  deltaSec: number
): SpringState {
  const clampedDt = Math.min(Math.max(deltaSec, 0), 0.05);
  if (clampedDt === 0) {
    return { value: current, velocity };
  }
  const steps = clampedDt > 0.02 ? 2 : 1;
  const dt = clampedDt / steps;
  let val = current;
  let vel = velocity;
  for (let i = 0; i < steps; i += 1) {
    const accel = (target - val) * stiffness - vel * damping;
    vel += accel * dt;
    val += vel * dt;
  }
  if (Math.abs(target - val) < 0.0002 && Math.abs(vel) < 0.0004) {
    return { value: target, velocity: 0 };
  }
  return { value: val, velocity: vel };
}

export interface InertialRotationState {
  yaw: number;
  angularVelocity: number;
}

/**
 * Smooth 360-degree sculptural rotation with tactile drag inertia:
 * - While dragging, smoothly follows pointer delta and estimates angular velocity.
 * - On release, coasts smoothly with exponential damping back toward the calm idle rotation speed.
 */
export function stepInertialRotation(
  currentYaw: number,
  currentVelocity: number,
  isDragging: boolean,
  pendingDragDeltaRad: number,
  idleSpeedRadPerSec: number,
  deltaSec: number
): InertialRotationState {
  const dt = Math.min(Math.max(deltaSec, 0.001), 0.05);
  const TAU = Math.PI * 2;
  const wrapYaw = (angle: number) => {
    const wrapped = angle % TAU;
    return wrapped < 0 ? wrapped + TAU : wrapped;
  };

  if (isDragging) {
    const instantVel = Math.max(-6.5, Math.min(6.5, pendingDragDeltaRad / dt));
    const blend = 1 - Math.exp(-16 * dt);
    const nextVel = currentVelocity + (instantVel - currentVelocity) * blend;
    return {
      yaw: wrapYaw(currentYaw + pendingDragDeltaRad),
      angularVelocity: nextVel,
    };
  }

  // Smoothly decay post-drag momentum into steady sculptural idle speed
  const coastBlend = 1 - Math.exp(-3.2 * dt);
  const nextVel = currentVelocity + (idleSpeedRadPerSec - currentVelocity) * coastBlend;
  return {
    yaw: wrapYaw(currentYaw + nextVel * dt),
    angularVelocity: nextVel,
  };
}

export function clampLabelToBox(
  xPx: number,
  yPx: number,
  boxWidth: number,
  boxHeight: number,
  labelHalfWidth = 72,
  labelHalfHeight = 16
): { left: number; top: number } {
  const pad = 10;
  const minX = labelHalfWidth + pad;
  const maxX = Math.max(minX, boxWidth - labelHalfWidth - pad);
  const minY = labelHalfHeight + pad;
  const maxY = Math.max(minY, boxHeight - labelHalfHeight - pad);

  return {
    left: Math.max(minX, Math.min(maxX, xPx)),
    top: Math.max(minY, Math.min(maxY, yPx)),
  };
}

export interface PlateTagCoord {
  anchorX: number;
  anchorY: number;
  tagY: number;
}

/**
 * Resolves vertical positions for the 3 stacked plate tags ("01", "02", "03")
 * inside a stage box of height `boxHeight`, preserving plate order and clean gaps.
 */
export function resolvePlateTagPositions(
  anchors: Array<{ x: number; y: number }>,
  boxHeight: number,
  minGap = 32,
  padY = 22
): PlateTagCoord[] {
  if (anchors.length !== 3) return [];
  const y0 = Math.max(padY, Math.min(boxHeight - padY - minGap * 2, anchors[0].y));
  const y1 = Math.max(y0 + minGap, Math.min(boxHeight - padY - minGap, anchors[1].y));
  const y2 = Math.max(y1 + minGap, Math.min(boxHeight - padY, anchors[2].y));

  return [
    { anchorX: anchors[0].x, anchorY: anchors[0].y, tagY: Math.round(y0) },
    { anchorX: anchors[1].x, anchorY: anchors[1].y, tagY: Math.round(y1) },
    { anchorX: anchors[2].x, anchorY: anchors[2].y, tagY: Math.round(y2) },
  ];
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function isSoftwareWebGLRenderer(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}
