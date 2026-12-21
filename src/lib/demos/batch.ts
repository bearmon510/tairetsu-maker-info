// Coordinates in metres. The audience is on the y = 9 side of this model stage.
export type Point = { x: number; y: number };
export type Group = 0 | 1 | 2;
export type Slot = Point & { group: Group };
export type Person = Slot & { id: number };
export type Route = { person: Person; slot: Slot };
export type Mode = 'tap' | 'front' | 'optimal';

export const groups: readonly Group[] = [0, 1, 2];
export const groupSize = 4;
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const previous: Person[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, group: Math.floor(i / 4) as Group, x: 9 + (i - 5.5) * 1.4434, y: 1.7,
}));

// Public, synthetic choreography. Keep the tap order as part of the input data.
export const sample: Slot[] = [1, 3, 0, 2, 5, 7, 4, 6, 9, 11, 8, 10].map(i => ({
  group: previous[i].group, x: previous[i].x, y: 7.4442 - 0.6 * Math.abs(i - 5.5),
}));

export function addSlot(slots: Slot[], slot: Slot) {
  if (slots.filter(s => s.group === slot.group).length >= groupSize) return slots;
  return [...slots, slot];
}

// Rectangular Hungarian algorithm. Rows = slots, columns = available people.
// A partial drawing chooses an injective subset without padding the cost matrix.
export function hungarian(cost: number[][]): number[] {
  const n = cost.length;
  if (!n) return [];
  const m = cost[0].length;
  if (n > m || cost.some(row => row.length !== m || !row.every(Number.isFinite))) {
    throw new RangeError('Invalid assignment matrix');
  }
  const u = Array(n + 1).fill(0), v = Array(m + 1).fill(0);
  const match = Array(m + 1).fill(0), parent = Array(m + 1).fill(0);
  for (let row = 1; row <= n; row++) {
    match[0] = row;
    let j = 0;
    const min = Array(m + 1).fill(Infinity), used = Array(m + 1).fill(false);
    do {
      used[j] = true;
      const i = match[j];
      let delta = Infinity, next = 0;
      for (let k = 1; k <= m; k++) {
        if (used[k]) continue;
        const reduced = cost[i - 1][k - 1] - u[i] - v[k];
        if (reduced < min[k]) {
          min[k] = reduced;
          parent[k] = j;
        }
        if (min[k] < delta) {
          delta = min[k];
          next = k;
        }
      }
      for (let k = 0; k <= m; k++) {
        if (used[k]) {
          u[match[k]] += delta;
          v[k] -= delta;
        } else min[k] -= delta;
      }
      j = next;
    } while (match[j]);
    do {
      const k = parent[j];
      match[j] = match[k];
      j = k;
    } while (j);
  }
  const result = Array<number>(n);
  for (let j = 1; j <= m; j++) if (match[j]) result[match[j] - 1] = j - 1;
  return result;
}

const side = (a: Point, b: Point, c: Point) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

// Only proper intersections count. Touching endpoints and collinear paths do not.
export function crosses({ person: a, slot: b }: Route, { person: c, slot: d }: Route) {
  return side(a,b,c) * side(a,b,d) < -1e-10 && side(c,d,a) * side(c,d,b) < -1e-10;
}

export function measure(routes: Route[]) {
  let crossings = 0, metres = 0;
  routes.forEach((route, i) => {
    metres += distance(route.person, route.slot);
    for (let j = 0; j < i; j++) if (crosses(route, routes[j])) crossings++;
  });
  return { crossings, metres };
}

// 2-opt across all routes, preserving group membership. Prefer fewer crossings,
// then shorter distance. Strict improvement on a finite set prevents cycles.
export function untangle(routes: Route[]) {
  let best = routes, score = measure(routes);
  while (true) {
    const current = best;
    for (let i = 0; i < current.length; i++) {
      for (let j = 0; j < i; j++) {
        const a = current[i], b = current[j];
        if (a.person.group !== b.person.group) continue;
        const candidate = current.slice();
        candidate[i] = { ...a, slot: b.slot };
        candidate[j] = { ...b, slot: a.slot };
        const next = measure(candidate);
        if (next.crossings < score.crossings ||
            (next.crossings === score.crossings && next.metres < score.metres - 1e-9)) {
          best = candidate;
          score = next;
        }
      }
    }
    if (best === current) return best;
  }
}

export function assign(slots: Slot[], mode: Mode): Route[] {
  const routes = groups.flatMap(group => {
    const people = previous.filter(p => p.group === group);
    const targets = slots.filter(s => s.group === group);
    if (mode === 'front') targets.sort((a,b) =>
      b.y - a.y || Math.abs(a.x - 9) - Math.abs(b.x - 9) || a.x - b.x);
    const order = mode === 'optimal'
      ? hungarian(targets.map(s => people.map(p => distance(p, s))))
      : targets.map((_, i) => i);
    return targets.map((slot, i) => ({ slot, person: people[order[i]] }));
  });
  return mode === 'optimal' ? untangle(routes) : routes;
}
