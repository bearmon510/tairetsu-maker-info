import { demoUI as d } from '../data/ui';
import {
  addSlot,
  assign,
  groupSize,
  measure,
  sample,
  type Group,
  type Mode,
  type Point,
  type Route,
  type Slot,
} from './demos/batch';
import { leftSide, mirror, moveLeft } from './demos/mirror';
import { initialSwap, tapPerson } from './demos/swap';

const colors = d.colors;
const teal = '#0F766E';
const blue = colors[0];
// The fourth and fifth members trade rows in the swap recording.
const swapNames = [...d.members];
[swapNames[3], swapNames[4]] = [swapNames[4], swapNames[3]];
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const limit = (v: number, low: number, high: number) => Math.max(low, Math.min(high, v));

export function mountDemo(root: HTMLElement) {
  const kind = root.dataset.demo;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const action = (name: string) => get<HTMLButtonElement>('[data-action="' + name + '"]');
  const hint = get('.instructions'),
    board = get('.board'),
    pieces = get('.pieces');
  const routes = root.querySelector<SVGSVGElement>('.routes')!;
  const chips = root.querySelectorAll<HTMLButtonElement>('[data-group]');
  const modes = root.querySelectorAll<HTMLButtonElement>('[data-mode]');
  const results = root.querySelectorAll<HTMLButtonElement>('[data-result]');
  let group: Group = 0,
    mode: Mode = 'optimal',
    slots: Slot[] = [],
    placed = false;
  let left = leftSide,
    reflected = false,
    swap = initialSwap(),
    swapping = true;
  let example = false,
    timer = 0,
    running = false;
  let drag: { pointer: number; start: Point; last: Point; index: number; moved: boolean } | null = null;

  // Reuse keyed nodes so a swap is one continuous movement, even on rapid taps.
  function piece(key: string, point: Point, id: number, color: string, flags = '') {
    const label = flags.includes('dashed') ? String(id) : (kind === 'swap' ? swapNames : d.members)[id - 1];
    let el = pieces.querySelector<HTMLElement>('[data-key="' + key + '"]');
    if (!el) {
      el = document.createElement(kind === 'swap' ? 'button' : 'span');
      el.dataset.key = key;
      el.append(document.createElement('b'));
      pieces.append(el);
      if (kind === 'swap') {
        el.setAttribute('aria-label', label);
        el.addEventListener('click', () => {
          manual();
          choosePerson(id);
        });
      }
    }
    el.className = 'piece ' + flags;
    el.style.left = (point.x / 18) * 100 + '%';
    el.style.top = point.y * 10 + '%';
    el.style.setProperty('--ink', color);
    el.firstElementChild!.textContent = label;
    el.dataset.ink = color;
    el.classList.toggle('long-name', label.length > 2);
    if (el instanceof HTMLButtonElement) {
      el.setAttribute('aria-pressed', String(swap.selected === id));
      el.disabled = !swapping;
    }
  }

  function choosePerson(id: number) {
    const from = swap.selected;
    const cancelled = from === id;
    swap = tapPerson(swap, id);
    showSwap();
    if (cancelled) hint.textContent = d.cancel;
  }

  function showSwap() {
    swap.order.forEach((id, i) => {
      piece(
        String(id),
        { x: 4.5 + (i % 4) * 3, y: i < 4 ? 3.2 : 6.6 },
        id,
        id <= 4 ? teal : blue,
        swap.selected === id ? 'selected' : '',
      );
    });
    get('.swap-bar span').textContent = !swapping
      ? '入れ替え終了'
      : swap.selected
        ? '入れ替え先をタップ'
        : '1人目をタップ';
    action('finish').textContent = swapping ? '終了' : '再開';
    hint.textContent = !swapping
      ? '「再開」で現在の隊形から続けられます。'
      : swap.selected
        ? d.swapNext(swapNames[swap.selected - 1])
        : swap.count
          ? d.swapped(swap.count)
          : d.swapStart;
  }

  function showMirror() {
    left.forEach((p, i) => piece('l' + i, p, i + 1, teal, placed ? '' : 'source'));
    if (reflected)
      mirror(left).forEach((p, i) =>
        piece('r' + i, p, placed ? i + 6 : i + 1, placed ? blue : teal, placed ? 'locked' : 'locked dashed'),
      );
    action('reflect').disabled = reflected;
    action('assign').disabled = !reflected || placed;
    hint.textContent = placed ? d.mirrorDone : reflected ? d.mirrorReady : d.mirrorStart;
  }

  function drawRoutes(list: Route[]) {
    routes.replaceChildren();
    for (const { person, slot } of list) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', 'M' + person.x + ' ' + person.y + ' L' + slot.x + ' ' + slot.y);
      line.setAttribute('stroke', colors[person.group]);
      line.setAttribute('stroke-width', '2');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      line.setAttribute('opacity', '.8');
      if (!reducedMotion()) {
        const length = pixels(person, slot);
        line.animate([{ strokeDasharray: '0 ' + length }, { strokeDasharray: length + ' 0' }], { duration: 500 });
      }
      routes.append(line);
    }
  }

  function showBatch(message?: string) {
    chips.forEach((el, i) => {
      el.setAttribute('aria-pressed', String(group === i));
      el.querySelector('span')!.textContent = slots.filter((s) => s.group === i).length + '/' + groupSize;
    });
    modes.forEach((el) => el.setAttribute('aria-pressed', String(mode === el.dataset.mode)));
    action('assign').disabled = !slots.length || placed;
    get('[data-action="assign"] span').textContent = '（合計' + slots.length + '人）';
    get('.comparison').hidden = !placed;
    root.dataset.placed = String(placed);
    get('[data-source]').textContent = example ? d.sample : d.custom;
    const comparisons = new Map<Mode, Route[]>();
    results.forEach((el) => {
      const key = el.dataset.result as Mode;
      el.disabled = !placed;
      el.setAttribute('aria-pressed', String(placed && key === mode));
      const strong = el.querySelector('strong')!;
      strong.textContent = '—';
      if (placed) {
        const list = assign(slots, key);
        comparisons.set(key, list);
        const { crossings, metres } = measure(list);
        strong.textContent = d.metric(crossings, metres.toFixed(2));
      }
    });
    const active = comparisons.get(mode) ?? [];

    drawRoutes(active);
    while (pieces.childElementCount > slots.length) pieces.lastElementChild!.remove();
    slots.forEach((slot, i) => {
      const match = active.find((r) => r.slot === slot);
      const localIndex = slots.slice(0, i + 1).filter((s) => s.group === slot.group).length;
      piece('p' + i, slot, match?.person.id ?? localIndex, colors[slot.group], placed ? '' : 'dashed');
    });
    const full = slots.filter((s) => s.group === group).length >= groupSize;
    hint.textContent =
      message ?? (placed ? d.choose : slots.length === 12 ? d.all : full ? d.full : slots.length ? d.adjust : d.tap);
  }

  function markExample(value: boolean) {
    example = value;
    action('example').setAttribute('aria-pressed', String(value));
    action('try').setAttribute('aria-pressed', String(!value));
  }

  function manual() {
    window.clearTimeout(timer);
    running = false;
    markExample(false);
  }

  function reset() {
    manual();
    drag = null;
    board.classList.remove('dragging');
    group = 0;
    mode = 'optimal';
    slots = [];
    placed = reflected = false;
    left = leftSide;
    swap = initialSwap();
    swapping = true;
    pieces.replaceChildren();
    if (kind === 'batch') showBatch();
    else if (kind === 'mirror') showMirror();
    else showSwap();
  }

  function play() {
    reset();
    markExample(true);
    running = true;
    const steps: (() => void)[] = [];
    if (kind === 'batch') {
      for (const s of sample)
        steps.push(() => {
          group = s.group;
          slots = addSlot(slots, s);
          showBatch(d.playing);
        });
      steps.push(
        () => {
          placed = true;
          mode = 'tap';
          showBatch();
        },
        () => {
          mode = 'optimal';
          showBatch();
        },
      );
    } else if (kind === 'mirror') {
      steps.push(
        () => {
          left = moveLeft(left, 0, { x: 2.6, y: 1.4 });
          showMirror();
        },
        () => {
          reflected = true;
          showMirror();
        },
        () => {
          placed = true;
          showMirror();
        },
      );
    } else {
      for (const id of [2, 7, 4, 5]) steps.push(() => choosePerson(id));
    }
    function next() {
      steps.shift()?.();
      if (!steps.length) {
        running = false;
        return;
      }
      if (reducedMotion()) next();
      else timer = window.setTimeout(next, kind === 'batch' ? (placed ? 1600 : 190) : 800);
    }
    next();
  }
  action('example').onclick = play;
  action('try').onclick = reset;
  action('reset').onclick = reset;

  chips.forEach(
    (chip, i) =>
      (chip.onclick = () => {
        manual();
        group = i as Group;
        showBatch();
      }),
  );
  [...modes, ...results].forEach(
    (el) =>
      (el.onclick = () => {
        if (running) {
          window.clearTimeout(timer);
          running = false;
        }
        mode = (el.dataset.mode ?? el.dataset.result) as Mode;
        showBatch();
      }),
  );
  if (kind === 'swap')
    action('finish').onclick = () => {
      manual();
      swapping = !swapping;
      swap.selected = null;
      showSwap();
    };
  if (kind === 'mirror')
    action('reflect').onclick = () => {
      manual();
      reflected = true;
      showMirror();
    };
  if (kind !== 'swap')
    action('assign').onclick = () => {
      if (running) manual();
      placed = true;
      if (kind === 'batch') showBatch();
      else showMirror();
    };

  // Distances for hit testing and tracing are CSS pixels, independent of stage scale.
  function point(e: PointerEvent) {
    const r = board.getBoundingClientRect();
    const radius = Math.min(r.width * 0.04, 24);
    return {
      x: (limit(e.clientX - r.left, radius, r.width - radius) * 18) / r.width,
      y: (limit(e.clientY - r.top, radius, r.height - radius) * 10) / r.height,
    };
  }
  function pixels(a: Point, b: Point) {
    return Math.hypot(((a.x - b.x) * board.clientWidth) / 18, ((a.y - b.y) * board.clientHeight) / 10);
  }
  function nearest(p: Point) {
    let index = -1,
      best = Infinity;
    (kind === 'batch' ? slots : left).forEach((s, i) => {
      const d = pixels(s, p);
      if (d < best && d <= Math.max(22, minSpacing() / 2)) {
        index = i;
        best = d;
      }
    });
    return index;
  }
  const minSpacing = () => Math.min(50, board.clientWidth * 0.078);
  function insert(p: Point) {
    const next = addSlot(slots, { ...p, group });
    if (next === slots) {
      showBatch(d.full);
      return false;
    }
    if (slots.some((s) => pixels(s, p) < minSpacing())) return false;
    slots = next;
    placed = false;
    showBatch();
    return true;
  }
  function move(e: PointerEvent) {
    if (!drag || drag.pointer !== e.pointerId) return;
    const p = point(e);
    if (!drag.moved && pixels(drag.start, p) < 6) return;
    if (kind === 'mirror') {
      const next = moveLeft(left, drag.index, p);
      if (next.every((s, i) => i === drag!.index || pixels(s, next[drag!.index]) >= 39)) {
        left = next;
        showMirror();
      }
    } else if (drag.index >= 0) {
      if (slots.every((s, i) => i === drag!.index || pixels(s, p) >= minSpacing())) {
        slots[drag.index] = { ...p, group: slots[drag.index].group };
        placed = false;
        showBatch();
      }
    } else {
      if (!drag.moved) insert(drag.start);
      const spacing = Math.max(40, board.clientWidth * 0.085);
      let gap = pixels(drag.last, p);
      while (gap >= spacing) {
        const from: Point = drag.last;
        const pos: Point = {
          x: from.x + ((p.x - from.x) * spacing) / gap,
          y: from.y + ((p.y - from.y) * spacing) / gap,
        };
        drag.last = pos;
        insert(pos);
        gap = pixels(pos, p);
      }
    }
    drag.moved = true;
  }
  function end() {
    drag = null;
    board.classList.remove('dragging');
  }
  if (kind !== 'swap') {
    board.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      const p = point(e),
        index = nearest(p);
      if (kind === 'mirror' && index < 0) return;
      manual();
      board.setPointerCapture(e.pointerId);
      board.classList.add('dragging');
      drag = { pointer: e.pointerId, start: p, last: p, index, moved: false };
    });
    board.addEventListener('pointermove', move);
    board.addEventListener('pointerup', (e) => {
      if (!drag || drag.pointer !== e.pointerId) return;
      move(e);
      if (kind === 'batch' && !drag.moved) {
        if (drag.index === -1) insert(drag.start);
        else {
          slots.splice(drag.index, 1);
          placed = false;
          showBatch();
        }
      }
      end();
    });
    board.addEventListener('lostpointercapture', end);
    board.addEventListener('pointercancel', end);
  }
  reset();
}
