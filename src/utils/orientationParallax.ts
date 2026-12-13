export type MotionCapability = 'prompt' | 'granted' | 'denied' | 'unavailable';

interface DeviceOrientationEventStaticWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export interface OrientationBaseline {
  baseBeta: number | null;
  baseGamma: number | null;
  prevBeta: number | null;
  prevGamma: number | null;
}

export interface NormalizedTilt {
  x: number;
  y: number;
}

const DEAD_ZONE_DEG = 1.5;
const MAX_TILT_DEG = 24;
const JUMP_THRESHOLD_DEG = 55;
const RECENTER_LIMIT_DEG = 58;

export function createOrientationBaseline(): OrientationBaseline {
  return {
    baseBeta: null,
    baseGamma: null,
    prevBeta: null,
    prevGamma: null,
  };
}

export function resetOrientationBaseline(baseline: OrientationBaseline): void {
  baseline.baseBeta = null;
  baseline.baseGamma = null;
  baseline.prevBeta = null;
  baseline.prevGamma = null;
}

export function detectMotionCapability(prefersReducedMotion: boolean): MotionCapability {
  if (typeof window === 'undefined' || prefersReducedMotion) {
    return 'unavailable';
  }

  if (!window.isSecureContext || !('DeviceOrientationEvent' in window)) {
    return 'unavailable';
  }

  const isTouchDevice =
    'ontouchstart' in window || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);

  const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventStaticWithPermission;
  const hasPermissionApi = typeof ctor.requestPermission === 'function';

  if (hasPermissionApi && isTouchDevice) {
    return 'prompt';
  }

  if (isTouchDevice) {
    return 'granted';
  }

  return 'unavailable';
}

export async function requestIosMotionPermission(): Promise<'granted' | 'denied'> {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    return 'denied';
  }
  const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationEventStaticWithPermission;
  if (typeof ctor.requestPermission !== 'function') {
    return 'granted';
  }
  try {
    const result = await ctor.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

function shortestAngleDiff(current: number, reference: number): number {
  let diff = current - reference;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
}

function getScreenOrientationAngle(): number {
  if (typeof screen !== 'undefined' && screen.orientation && typeof screen.orientation.angle === 'number') {
    return screen.orientation.angle;
  }
  const winOrient = (window as Window & { orientation?: number }).orientation;
  return typeof winOrient === 'number' ? winOrient : 0;
}

function normalizeAxisTilt(deg: number): number {
  const abs = Math.abs(deg);
  if (abs <= DEAD_ZONE_DEG) {
    return 0;
  }
  const clamped = Math.min(abs, MAX_TILT_DEG);
  const ratio = (clamped - DEAD_ZONE_DEG) / (MAX_TILT_DEG - DEAD_ZONE_DEG);
  const eased = 1 - Math.pow(1 - ratio, 1.35);
  return Math.sign(deg) * Math.min(1, eased);
}

export function computeNormalizedTilt(
  beta: number | null,
  gamma: number | null,
  baseline: OrientationBaseline
): NormalizedTilt | null {
  if (beta === null || gamma === null || Number.isNaN(beta) || Number.isNaN(gamma)) {
    return null;
  }

  if (
    baseline.baseBeta === null ||
    baseline.baseGamma === null ||
    baseline.prevBeta === null ||
    baseline.prevGamma === null
  ) {
    baseline.baseBeta = beta;
    baseline.baseGamma = gamma;
    baseline.prevBeta = beta;
    baseline.prevGamma = gamma;
    return { x: 0, y: 0 };
  }

  // Protect against sudden gimbal flips or abrupt posture changes
  const stepBeta = Math.abs(shortestAngleDiff(beta, baseline.prevBeta));
  const stepGamma = Math.abs(gamma - baseline.prevGamma);
  baseline.prevBeta = beta;
  baseline.prevGamma = gamma;

  if (stepBeta > JUMP_THRESHOLD_DEG || stepGamma > JUMP_THRESHOLD_DEG) {
    baseline.baseBeta = beta;
    baseline.baseGamma = gamma;
    return null;
  }

  const rawBeta = shortestAngleDiff(beta, baseline.baseBeta);
  const rawGamma = gamma - baseline.baseGamma;

  if (Math.abs(rawBeta) > RECENTER_LIMIT_DEG || Math.abs(rawGamma) > RECENTER_LIMIT_DEG) {
    baseline.baseBeta += rawBeta * 0.12;
    baseline.baseGamma += rawGamma * 0.12;
  }

  const angle = ((getScreenOrientationAngle() % 360) + 360) % 360;
  let tiltX = rawGamma;
  let tiltY = rawBeta;

  if (angle === 90) {
    tiltX = -rawBeta;
    tiltY = rawGamma;
  } else if (angle === 270) {
    tiltX = rawBeta;
    tiltY = -rawGamma;
  } else if (angle === 180) {
    tiltX = -rawGamma;
    tiltY = -rawBeta;
  }

  return {
    x: normalizeAxisTilt(tiltX),
    y: normalizeAxisTilt(tiltY),
  };
}
