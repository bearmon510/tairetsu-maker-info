import type { Point } from './batch';

export const leftSide: Point[] = [
  { x: 1.6, y: 2 }, { x: 4.9, y: 2 }, { x: 3.25, y: 4.5 },
  { x: 6.8, y: 4.5 }, { x: 5.1, y: 7 },
];
export function mirror(points: Point[]) {
  return points.map(({ x, y }) => ({ x: 18 - x, y }));
}
export function moveLeft(points: Point[], index: number, next: Point) {
  return points.map((point, i) => i === index ? {
    x: Math.max(1.2, Math.min(7.7, next.x)), y: Math.max(1, Math.min(8, next.y)),
  } : point);
}
