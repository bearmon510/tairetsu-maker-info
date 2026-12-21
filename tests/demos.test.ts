import { describe, expect, it } from 'vitest';
import { addSlot, assign, crosses, hungarian, measure, previous, sample, untangle, type Slot } from '../src/lib/demos/batch';
import { leftSide, mirror, moveLeft } from '../src/lib/demos/mirror';
import { initialSwap, tapPerson } from '../src/lib/demos/swap';

describe('一括配置', () => {
  it.each([['tap', 9, '54.95'], ['optimal', 0, '47.33']] as const)('%s の交差と実距離', (mode, n, m) => {
    const routes = assign(sample, mode);
    const { crossings, metres } = measure(routes);
    expect(crossings).toBe(n);
    expect(metres.toFixed(2)).toBe(m);
    expect(routes.every(r => r.person.group === r.slot.group)).toBe(true);
    expect(new Set(routes.map(r => r.person)).size).toBe(12);
  });
  it('長方形の費用行列と空入力', () => {
    expect(hungarian([[4, 1, 3], [2, 0, 5]])).toEqual([1, 0]);
    expect(hungarian([])).toEqual([]);
    expect(() => hungarian([[1],[2]])).toThrow();
  });
  it('2-opt は組を保ちながら交差を解く', () => {
    const routes = assign(sample, 'tap');
    const result = untangle(routes);
    expect(measure(result).crossings).toBe(0);
    expect(measure(routes).crossings).toBe(9);
    expect(result.every(r => r.person.group === r.slot.group)).toBe(true);
  });
  it('自由配置でも距離を再計算し、途中の組には近い人を割り当てる', () => {
    const routes = assign([previous[3], previous[7], previous[8]], 'optimal');
    expect(routes.map(r => r.person.id)).toEqual([4,8,9]);
    expect(measure(routes)).toEqual({ crossings: 0, metres: 0 });
    expect(crosses(routes[0], routes[0])).toBe(false);
  });
  it('前列、中央、左の順で決める', () => {
    const points: Slot[] = [2, 8, 11, 15].map((x,i) => ({ x, y: i === 3 ? 7 : 4, group: 0 }));
    expect(assign(points, 'front').map(r => r.slot.x)).toEqual([15, 8, 11, 2]);
  });
  it('組ごとに4人で止まる', () => {
    const slots = sample.slice(0,4);
    expect(addSlot(slots, sample[0])).toBe(slots);
    expect(addSlot(slots, sample[4])).toHaveLength(5);
  });
});
describe('ミラー配置', () => {
  it('移動した5人を中心線で反転する', () => {
    const left = moveLeft(leftSide, 1, { x: 4, y: 5 });
    const right = mirror(left);
    expect(right).toHaveLength(5);
    expect(right[1]).toEqual({ x: 14, y: 5 });
    right.forEach((p,i) => expect(p.x + left[i].x).toBe(18));
    expect(moveLeft(left, 0, { x: 17, y: 0 })[0].x).toBeLessThan(9);
  });
});
describe('入れ替え', () => {
  it('同じ人の再タップは選択解除', () => {
    expect(tapPerson(tapPerson(initialSwap(), 3), 3)).toEqual(initialSwap());
  });
  it('別のペアを続けて入れ替えられる', () => {
    const result = [3, 5, 4, 1].reduce(tapPerson, initialSwap());
    expect(result).toEqual({ order: [4,2,5,1,3,6,7,8], count: 2, selected: null });
  });
});
