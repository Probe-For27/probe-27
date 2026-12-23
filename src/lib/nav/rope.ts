export interface Vec2 {
  x: number;
  y: number;
}

export interface RopePoint {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  pinned: boolean;
}

export interface Rope {
  points: RopePoint[];
  restLength: number;
}

export interface CreateRopeOptions {
  minSegments: number;
  maxSegments: number;
  targetSegmentLength: number;
  slack: number;
}

export interface StepRopeOptions {
  gravity: number;
  damping: number;
  iterations: number;
  dt: number;
}

export function createRope(
  start: Vec2,
  end: Vec2,
  options: CreateRopeOptions,
): Rope {
  const straight = Math.max(
    Math.hypot(end.x - start.x, end.y - start.y),
    1,
  );
  const segmentCount = Math.min(
    options.maxSegments,
    Math.max(
      options.minSegments,
      Math.round(straight / options.targetSegmentLength),
    ),
  );
  const restLength = (straight * options.slack) / segmentCount;
  const points: RopePoint[] = [];

  for (let i = 0; i <= segmentCount; i += 1) {
    const t = i / segmentCount;
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t;
    points.push({
      x,
      y,
      prevX: x,
      prevY: y,
      pinned: i === 0 || i === segmentCount,
    });
  }

  return { points, restLength };
}

export function stepRope(rope: Rope, options: StepRopeOptions): void {
  const { gravity, damping, iterations, dt } = options;
  const gravityStep = gravity * dt * dt;

  for (const point of rope.points) {
    if (point.pinned) continue;

    const vx = (point.x - point.prevX) * damping;
    const vy = (point.y - point.prevY) * damping;

    point.prevX = point.x;
    point.prevY = point.y;
    point.x += vx;
    point.y += vy + gravityStep;
  }

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    for (let i = 0; i < rope.points.length - 1; i += 1) {
      const a = rope.points[i];
      const b = rope.points[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist === 0) continue;

      const correction = (dist - rope.restLength) / dist;
      const ox = dx * correction;
      const oy = dy * correction;

      if (a.pinned && b.pinned) continue;

      if (a.pinned) {
        b.x -= ox;
        b.y -= oy;
      } else if (b.pinned) {
        a.x += ox;
        a.y += oy;
      } else {
        a.x += ox * 0.5;
        a.y += oy * 0.5;
        b.x -= ox * 0.5;
        b.y -= oy * 0.5;
      }
    }
  }
}

export function applyImpulse(
  rope: Rope,
  impulseX: number,
  impulseY: number,
): void {
  for (const point of rope.points) {
    if (point.pinned) continue;
    point.prevX -= impulseX;
    point.prevY -= impulseY;
  }
}

export function getMaxMovement(rope: Rope): number {
  let max = 0;
  for (const point of rope.points) {
    if (point.pinned) continue;
    const movement = Math.hypot(point.x - point.prevX, point.y - point.prevY);
    if (movement > max) max = movement;
  }
  return max;
}
