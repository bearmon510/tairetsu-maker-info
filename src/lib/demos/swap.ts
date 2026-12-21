export type Swap = { order: number[]; selected: number | null; count: number };
export const initialSwap = (): Swap => ({
  order: [1, 2, 3, 4, 5, 6, 7, 8], selected: null, count: 0,
});

export function tapPerson(state: Swap, id: number): Swap {
  const { order, selected, count } = state;
  if (!order.includes(id)) return state;
  if (selected === null) return { order, selected: id, count };
  if (id === selected) return { order, selected: null, count };
  return {
    order: order.map(n => n === id ? selected : n === selected ? id : n),
    selected: null, count: count + 1,
  };
}
