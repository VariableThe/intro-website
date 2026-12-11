export type Shot = readonly [x: number, y: number, z: number, targetX: number, targetY: number, targetZ: number];

const wide: Shot[] = [
  [0, -0.8, 8.8, 0, -0.8, 0],
  [1.2, 0.2, 3.3, 0.7, -0.4, -3],
  [1.9, 0, -4.8, 1, 0, -12.5],
  [-2, 0.15, -16.5, -0.8, 0, -24],
  [2.1, 0.05, -28.2, 1, 0, -36],
  [-2.1, 0, -40.3, -0.8, 0, -48],
  [1.6, 0.05, -52.5, 0.8, 0, -60],
];

const narrow: Shot[] = wide.map(([x, y, z, tx, ty, tz], i) =>
  [x * 0.30, i ? y - 1.0 : y, z + (i ? 1.2 : 0.9), tx * 0.27, i ? ty - 1.1 : ty, tz]
);

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function readPosition(scroll: number, offsets: readonly number[]) {
  if (offsets.length < 2) return 0;
  for (let i = 1; i < offsets.length; i++) {
    if (scroll < offsets[i]) {
      return i - 1 + clamp((scroll - offsets[i - 1]) / Math.max(1, offsets[i] - offsets[i - 1]));
    }
  }
  return Math.min(5, offsets.length - 1);
}

export function getShot(chapter: number, compact: boolean): Shot {
  const poses = compact ? narrow : wide;
  const continuous = chapter < 1 ? (chapter < 0.52 ? chapter / 0.52 : 1 + (chapter - 0.52) / 0.48) : chapter + 1;
  const point = Math.max(0, Math.min(6, continuous));
  const from = Math.min(5, Math.floor(point));
  const t = point - from;
  const blend = t * t * (3 - 2 * t);
  const a = poses[from], b = poses[from + 1];
  return [0, 1, 2, 3, 4, 5].map(i => a[i] + (b[i] - a[i]) * blend) as unknown as Shot;
}
