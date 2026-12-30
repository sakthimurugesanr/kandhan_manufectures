'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '@/components/store/store-provider';
import './Tarrow.css';

/* ---------- data ---------- */

const IMG = {
  men: '/images/tarrow-0.webp',
  packs: '/images/tarrow-1.webp',
  plate: '/images/tarrow-2.webp',
};

type Box = [x: number, y: number, w: number, h: number];
type Piece = [box: Box, name: string, desc: string, price: number];

/* Pieces: box in the 3200 x 2560 packshot sheet, then copy */
const PIECES = {
  navyJacket: [[56, 100, 536, 488], 'Harbour Duck Jacket', 'Dense cotton duck, built to last.', 165],
  khakiKnee: [[776, 68, 312, 556], 'Double-Knee Pant', 'Reinforced knees, roomy straight leg.', 128],
  ecruTee: [[1324, 108, 512, 484], 'Heavy Crew Tee', 'Thick ecru jersey with a tight collar.', 48],
  boots: [[2028, 212, 396, 352], 'Foreman Lace Boot', 'Full-grain leather on a welted sole.', 240],
  brickJacket: [[2608, 96, 532, 492], 'Kiln Chore Jacket', 'Brick canvas with three patch pockets.', 172],
  ecruPant: [[164, 700, 320, 580], 'Plaster Canvas Pant', 'Undyed canvas, cut wide and straight.', 118],
  brickBeanie: [[744, 796, 384, 360], 'Kiln Watch Cap', 'Ribbed merino with a deep turn-up.', 42],
  sandJacket: [[1324, 712, 520, 516], 'Quarry Overshirt', 'Washed sand twill, worn open or shut.', 154],
  navyPant: [[2072, 708, 324, 572], 'Yard Work Pant', 'Navy twill with a hammer-ready seat.', 112],
  navyBeanie: [[2672, 796, 384, 360], 'Dock Watch Cap', 'Close-knit wool for early starts.', 42],
  navyTee: [[80, 1384, 492, 472], 'Night Shift Tee', 'Midnight jersey, soft from day one.', 48],
  overalls: [[804, 1284, 264, 636], 'Rigger Bib Overall', 'Navy duck with brass side buttons.', 186],
  ecruLong: [[1340, 1364, 476, 496], 'Long Shift Crew', 'Long-sleeve jersey with ribbed cuffs.', 64],
  ecruJacket: [[1964, 1368, 540, 496], 'Plaster Zip Jacket', 'Light canvas, full zip, two pockets.', 158],
  brownTee: [[2628, 1380, 488, 468], 'Timber Crew Tee', 'Earth-brown cotton in a boxy cut.', 48],
  tote: [[128, 1960, 380, 496], 'Kiln Tool Tote', 'Waxed canvas with six outer pockets.', 78],
  brickShirt: [[684, 1964, 504, 508], 'Brickyard Overshirt', 'Brushed cotton, heavy as a jacket.', 138],
  sandTee: [[1336, 1984, 488, 460], 'Gravel Crew Tee', 'Sand jersey that hides the dust.', 48],
  navyCap: [[2032, 2056, 400, 356], 'Siteline Cap', 'Six-panel twill with a curved brim.', 38],
  carpenter: [[2712, 1936, 300, 556], 'Carpenter Pant', 'Khaki drill with a side tool loop.', 124],
} satisfies Record<string, Piece>;

type PieceKey = keyof typeof PIECES;

interface Look {
  name: string;
  /** crop in the 3504 x 2336 cut-out sheet */
  box: Box;
  pieces: PieceKey[];
  /** patches of studio grey the background remover left behind (sheet px) */
  erase?: [number, number][][];
  /** contact shadow: centre and width as fractions of the look */
  shadow: [centre: number, width: number];
}

/* queue order, front first */
const LOOKS: Look[] = [
  { name: 'Dock Walker', box: [264, 48, 588, 1064], shadow: [0.5, 1.2],
    pieces: ['navyJacket', 'khakiKnee', 'ecruTee', 'boots'] },
  { name: 'Brick Shift', box: [1556, 60, 372, 1048], shadow: [0.49, 1.35],
    pieces: ['brickJacket', 'ecruPant', 'brickBeanie'],
    erase: [[[1608, 645], [1615, 645], [1616, 663], [1618, 672], [1611, 670], [1606, 660]]] },
  { name: 'Quarry Hand', box: [2696, 60, 388, 1056], shadow: [0.5, 1.1],
    pieces: ['sandJacket', 'navyPant', 'navyTee', 'navyBeanie'] },
  { name: 'Night Rig', box: [384, 1204, 336, 1052], shadow: [0.5, 1.15],
    pieces: ['overalls', 'ecruLong', 'boots'],
    erase: [
      [[470, 1480], [491, 1469], [500, 1469], [512, 1491], [515, 1520], [505, 1526], [494, 1514], [481, 1499]],
      [[489, 1569], [500, 1574], [512, 1589], [508, 1590], [499, 1582]],
    ] },
  { name: 'Plaster Run', box: [1500, 1204, 416, 1044], shadow: [0.55, 1.15],
    pieces: ['ecruJacket', 'brownTee', 'carpenter', 'tote'] },
  { name: 'Kiln Break', box: [2688, 1200, 388, 1044], shadow: [0.58, 1.2],
    pieces: ['brickShirt', 'sandTee', 'navyCap'] },
];

/* Slots, front to back: x (of stage width), feet, height (of front height), alpha */
type Slot = [x: number, feet: number, h: number, a: number];
const WIDE: Slot[] = [[0.818, 0, 1, 1], [0.586, 0.061, 0.8, 1], [0.368, 0.095, 0.64, 0.97], [0.18, 0.11, 0.55, 0.82], [0.027, 0.142, 0.436, 0.5], [-0.13, 0.16, 0.38, 0]];
const STACK: Slot[] = [[0.8, 0, 1, 1], [0.555, 0.061, 0.8, 1], [0.363, 0.095, 0.64, 0.97], [0.205, 0.11, 0.55, 0.82], [0.068, 0.142, 0.436, 0.5], [-0.13, 0.16, 0.38, 0]];

/* Timing, ms */
const T = {
  delay: 33, glide: 780, settleAt: 800, settle: 230, settleBy: 1.065,
  ghostFrom: 150, ghostTo: 690, pop: 75,
  pillOut: 270, pillIn: 540, pillFade: 150,
  blank: 40, every: 2000, wheel: 70,
};

/* Wheel and drag */
const C = {
  spring: 8.5,     // critically damped, per second
  perStep: 300,    // wheel px per look
  snapAfter: 130,  // ms without a wheel event before settling on a look
  snapSlack: 0.08, // ignores trackpad crumbs
  dragFrom: 6,     // px before a press becomes a drag
  project: 0.18,   // s of release speed added to a flick
  minSample: 50,   // ms, so a very quick flick is not read as a huge speed
  maxFling: 2,     // looks past the release point
  takeOver: 280,   // ms to blend out of an interrupted move
  touchRead: 6000, // ms autoplay waits after touching the panel
};

const END = T.settleAt + T.settle;
const N = LOOKS.length;

/* ---------- maths ---------- */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mod = (v: number) => ((v % N) + N) % N;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

function bezier(a: number, b: number, c: number, d: number) {
  const at = (t: number, p: number, q: number) => 3 * (1 - t) * (1 - t) * t * p + 3 * (1 - t) * t * t * q + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 22; i++) {
      t = (lo + hi) / 2;
      if (at(t, a, c) < x) lo = t; else hi = t;
    }
    return at(t, b, d);
  };
}
const glideEase = bezier(0.75, 0, 0.3, 0.95);

/* ---------- engine types ---------- */

const KEYS = ['x', 'f', 'h', 'a', 'blur'] as const;
type Pose = Record<(typeof KEYS)[number], number> & { z?: number };

interface Item {
  look: Look;
  el: HTMLDivElement;
  canvas: HTMLCanvasElement;
  slot: number;
  from: Pose | null;
  now: Pose | null;
  carry: Pose;
  wrap: boolean;
  pop: boolean;
  w: number;
  h: number;
  k: number;
}

interface Drive {
  pos: number; v: number; target: number; shown: number; since: number;
  last: number; first: number; snapAt: number; dir: number; held: boolean;
}

interface Press {
  id: number; x: number; startX: number; start: number;
  dragging: boolean; trail: [number, number][];
}

interface Geometry { W: number; foot: number; size: number; slots: Slot[]; unit: number }

interface EngineApi {
  go: (slot: number) => void;
  hover: (slot: number) => void;
  unhover: (slot: number) => void;
  touched: () => void;
  panelFilled: () => void;
}

interface EngineElements {
  root: HTMLDivElement; stage: HTMLElement; intro: HTMLDivElement; pill: HTMLDivElement;
  panel: HTMLElement; scroller: HTMLDivElement; inner: HTMLDivElement; cards: HTMLUListElement;
  track: HTMLDivElement; thumb: HTMLDivElement; looks: HTMLDivElement; hits: HTMLDivElement;
}

interface EngineCallbacks {
  onFront: (front: number) => void;
  onPanel: (front: number) => void;
  onAnnounce: (front: number) => void;
}

/* ---------- animation engine: runs outside React so frames never re-render ---------- */

function createEngine(dom: EngineElements, cb: EngineCallbacks) {
  const { root, stage, intro, pill, panel, scroller, inner, cards, track, thumb } = dom;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = matchMedia('(max-width:900px)');
  const listeners = new AbortController();
  const { signal } = listeners;
  const timers: number[] = [];
  const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };

  let disposed = false;
  let raf = 0;
  let G: Geometry | null = null;
  let moveStart = -1e9;
  let front = 0;
  let hover = -1;
  let lastAdvance = performance.now();
  let sheet: HTMLImageElement | null = null;
  let drive: Drive | null = null; // set while the wheel or a drag owns the runway
  let press: Press | null = null;
  let touchReadUntil = 0;
  let blankTimer = 0;
  let wheelTo: number | null = null;
  let swallowClick = false;
  let reading = false;
  let pillA = 0;
  let pillFor: Item | null = null;
  let last = performance.now();

  const items: Item[] = Array.from(dom.looks.children as HTMLCollectionOf<HTMLDivElement>, (el, i) => ({
    look: LOOKS[i], el, canvas: el.querySelector('canvas')!, slot: i, from: null, now: null,
    carry: { x: 0, f: 0, h: 0, a: 0, blur: 0 }, wrap: false, pop: false, w: 0, h: 0, k: 0,
  }));

  function slotState(s: number): Pose {
    const [x, f, h, a] = G!.slots[s];
    return { x, f, h, a, blur: 0 };
  }

  /* state of one look, ms after the last move began */
  function stateAt(it: Item, ms: number): Pose {
    const to = slotState(it.slot), a = it.from;
    if (!a || ms >= END) return to;

    const p = glideEase(clamp((ms - T.delay) / T.glide));
    const out: Pose = { x: lerp(a.x, to.x, p), f: lerp(a.f, to.f, p), h: 0, a: lerp(a.a, to.a, p), blur: 0 };

    if (it.slot === 1) {
      const before = to.h / T.settleBy;
      out.h = ms < T.settleAt ? lerp(a.h, before, p) : lerp(before, to.h, smooth(clamp((ms - T.settleAt) / T.settle)));
    } else if (it.pop) {
      const q = clamp(ms / T.pop);
      out.h = lerp(a.h, to.h, 1 - (1 - q) * (1 - q));
      out.a = lerp(a.a, to.a, q);
    } else {
      out.h = lerp(a.h, to.h, p);
    }

    if (it.wrap) {
      const g = Math.sin(Math.PI * clamp((ms - T.ghostFrom) / (T.ghostTo - T.ghostFrom)));
      out.a *= 1 - 0.68 * g;
      out.blur = 7 * g;
    } else if (!it.pop) {
      out.blur = 1.8 * Math.sin(Math.PI * clamp((ms - 280) / 340));
    }
    return out;
  }

  /* bring the look in slot k to the front */
  function go(k: number, now = performance.now(), auto = false) {
    if (!k || !sheet) return;
    drive = null;
    for (const it of items) {
      it.from = { ...(it.now || slotState(it.slot)) };
      it.wrap = it.slot < k;
      it.pop = k > 1 && it.slot === k;
      it.slot = (it.slot - k + N) % N;
    }
    front = (front + k) % N;
    moveStart = reduced.matches ? -1e9 : now;
    lastAdvance = now;
    for (const it of items) it.el.style.zIndex = String(it.wrap ? 1 : 10 - it.slot);
    cb.onFront(front);
    swapPanel();
    if (!auto) cb.onAnnounce(front);
  }

  /* Wheel and drag: a continuous position along the loop, in looks */
  function scrubState(i: number, pos: number, speed: number): Pose {
    const base = Math.floor(pos + 1e-6);
    const q = clamp(pos - base);
    const s = mod(i - base);
    const a = slotState(s);
    if (q < 1e-4) return { ...a, z: 10 - s };

    const to = mod(s - 1), b = slotState(to), mid = Math.sin(Math.PI * q);
    const out: Pose = { x: lerp(a.x, b.x, q), f: lerp(a.f, b.f, q), h: lerp(a.h, b.h, q), a: lerp(a.a, b.a, q), blur: 0, z: 10 - to };
    if (s === 0) {
      const g = Math.pow(mid, 0.7);
      out.a *= 1 - 0.68 * g;
      out.blur = 7 * g;
      out.z = 1;
    } else {
      out.blur = 1.8 * mid * clamp(Math.abs(speed) / 2);
    }
    return out;
  }

  function takeOver(now: number): Drive {
    if (drive) return drive;
    let pos = front, v = 0;
    const ms = now - moveStart;
    // part-way through a one-look move: pick it up where it is, at the speed it has
    if (ms < END && items.filter(it => it.wrap).length === 1) {
      const at = (t: number) => glideEase(clamp((t - T.delay) / T.glide));
      pos = front - 1 + at(ms);
      v = (at(ms + 8) - at(ms - 8)) / 0.016;
    }
    // whatever is left over is blended out, so nothing jumps
    items.forEach((it, i) => {
      const was = it.now || slotState(it.slot), will = scrubState(i, pos, v);
      for (const key of KEYS) it.carry[key] = was[key] - will[key];
      it.from = null;
      it.wrap = it.pop = false;
    });
    drive = { pos, v, target: front, shown: front, since: now, last: now, first: front, snapAt: 0, dir: 0, held: false };
    moveStart = -1e9;
    return drive;
  }

  function driveState(d: Drive, i: number, now: number): Pose {
    const s = scrubState(i, d.pos, d.v);
    const left = 1 - smooth(clamp((now - d.since) / C.takeOver));
    if (left) for (const key of KEYS) s[key] += items[i].carry[key] * left;
    return s;
  }

  /* the panel follows whichever look is nearest the front */
  function showNearest() {
    const d = drive!;
    if (Math.abs(d.pos - d.shown) <= 0.54) return;
    d.shown = Math.round(d.pos);
    front = mod(d.shown);
    items.forEach((it, i) => { it.slot = mod(i - front); });
    cb.onFront(front);
    swapPanel();
  }

  function settle(now: number) {
    const d = drive!;
    d.pos = d.target;
    showNearest();
    drive = null;
    items.forEach(it => { it.el.style.zIndex = String(10 - it.slot); });
    if (front !== mod(d.first)) cb.onAnnounce(front);
    lastAdvance = now;
  }

  function stepDrive(now: number) {
    const d = drive;
    if (!d) return;
    const dt = Math.max(0, Math.min(now - d.last, 250)) / 1000;
    d.last = now;
    lastAdvance = now;
    if (d.held) return;

    if (d.snapAt && now >= d.snapAt) {
      d.target = d.dir > 0 ? Math.ceil(d.target - C.snapSlack) : Math.floor(d.target + C.snapSlack);
      d.snapAt = 0;
    }
    if (reduced.matches) {
      if (!d.snapAt) settle(now);
      return;
    }
    const x = d.pos - d.target, b = d.v + C.spring * x, e = Math.exp(-C.spring * dt);
    d.pos = d.target + (x + b * dt) * e;
    d.v = (d.v - C.spring * b * dt) * e;
    showNearest();
    if (!d.snapAt && Math.abs(d.pos - d.target) < 0.002 && Math.abs(d.v) < 0.03) settle(now);
  }

  stage.addEventListener('wheel', e => {
    if (e.ctrlKey || !sheet || (!e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX))) return;
    e.preventDefault();
    if (press?.dragging) return;
    const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!raw) return;
    const px = raw * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? C.perStep : 1);
    const now = performance.now(), d = takeOver(now), dir = Math.sign(px);
    // turning round starts from the look on screen instead of unwinding what was queued
    if (d.dir && dir !== d.dir) d.target = Math.round(d.pos);
    d.dir = dir;
    d.target = clamp(d.target + px / C.perStep, d.pos - N, d.pos + N);
    d.snapAt = now + C.snapAfter;
    lastAdvance = now;
    touchReadUntil = 0;
  }, { passive: false, signal });

  const stepPx = () => ((G!.slots[0][0] - G!.slots[4][0]) / 4) * G!.W;

  stage.addEventListener('pointerdown', e => {
    swallowClick = false;
    if (!e.isPrimary || e.button !== 0 || !sheet || (e.target as Element).closest('.tool')) return;
    press = { id: e.pointerId, x: e.clientX, startX: 0, start: 0, dragging: false, trail: [] };
    touchReadUntil = 0;
  }, { signal });

  function release(e: PointerEvent) {
    if (!press || e.pointerId !== press.id) return;
    const p = press, now = performance.now();
    press = null;
    lastAdvance = now;
    if (!p.dragging) return;
    stage.classList.remove('dragging');

    const d = drive;
    if (!d) return;
    // holding still before letting go means no flick
    if (now - p.trail[p.trail.length - 1][0] > 90) d.v = 0;
    const from = Math.round(p.start), moved = d.pos - p.start;
    // a short flick cannot throw the line further than about the distance dragged
    const fling = Math.min(C.maxFling, 0.2 + Math.abs(moved));
    let target = Math.round(d.pos + clamp(d.v * C.project, -fling, fling));
    // a short, deliberate drag still moves one look
    if (target === from && Math.abs(moved) > 0.22 && d.v * moved >= 0) target = from + Math.sign(moved);
    const gap = target - d.pos;
    // capped, so the spring cannot overshoot
    d.v = d.v * gap > 0 ? Math.sign(gap) * Math.min(Math.abs(d.v), C.spring * Math.abs(gap)) : 0;
    d.target = target;
    d.held = false;
    d.last = now;
  }

  addEventListener('pointermove', e => {
    if (!press || e.pointerId !== press.id) return;
    if (!(e.buttons & 1)) return release(e);
    const now = performance.now();
    if (!press.dragging) {
      const dx = e.clientX - press.x;
      if (Math.abs(dx) < C.dragFrom) return;
      const d = takeOver(now);
      d.held = true;
      d.snapAt = 0;
      d.v = 0;
      press.dragging = true;
      // measure from the threshold, so the first move does not jump
      press.startX = press.x + Math.sign(dx) * C.dragFrom;
      press.start = d.pos;
      press.trail = [[now, d.pos]];
      swallowClick = true;
      hover = -1;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('dragging');
    }
    const d = drive!;
    // the line walks to the right, so dragging right goes forward
    d.pos = press.start + (e.clientX - press.startX) / stepPx();
    press.trail.push([now, d.pos]);
    while (press.trail.length > 2 && now - press.trail[0][0] > 100) press.trail.shift();
    const [t0, p0] = press.trail[0];
    d.v = (d.pos - p0) / (Math.max(now - t0, C.minSample) / 1000);
    showNearest();
  }, { signal });

  addEventListener('pointerup', release, { signal });
  addEventListener('pointercancel', release, { signal });
  stage.addEventListener('click', e => {
    if (!swallowClick || !e.detail) return;
    swallowClick = false;
    e.stopPropagation();
  }, { capture: true, signal });

  /* panel */
  function swapPanel() {
    if (reduced.matches) return cb.onPanel(front);
    if (blankTimer) return;
    cards.style.opacity = '0';
    blankTimer = window.setTimeout(() => {
      blankTimer = 0;
      cb.onPanel(front);
    }, T.blank);
  }

  function fitPacks() {
    cards.querySelectorAll<HTMLDivElement>('.pack').forEach(el => {
      const [px, py, pw, ph] = PIECES[el.dataset.piece as PieceKey][0];
      // a little of the sheet's own grey around each piece, feathered by the mask
      const x = px - pw * 0.045, y = py - ph * 0.035, w = pw * 1.09, h = ph * 1.07;
      const box = el.parentElement!.getBoundingClientRect();
      // the floors keep hats and boots smaller than jackets
      const k = Math.min((box.width * 0.8) / Math.max(pw, 470), (box.height * 0.8) / Math.max(ph, 540));
      Object.assign(el.style, {
        width: `${w * k}px`,
        height: `${h * k}px`,
        backgroundImage: `url("${IMG.packs}")`,
        backgroundSize: `${3200 * k}px ${2560 * k}px`,
        backgroundPosition: `${-x * k}px ${-y * k}px`,
      });
    });
  }

  function drawThumb() {
    const view = scroller.clientHeight, all = scroller.scrollHeight;
    track.hidden = all <= view + 1;
    if (track.hidden) return;
    const size = Math.max(28, (view * view) / all);
    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${((view - size) * scroller.scrollTop) / (all - view)}px)`;
  }

  scroller.addEventListener('scroll', () => { drawThumb(); lastAdvance = performance.now(); }, { passive: true, signal });
  scroller.addEventListener('wheel', e => {
    if (reduced.matches || e.ctrlKey) return;
    if ((e.deltaY < 0 && scroller.scrollTop <= 0) ||
      (e.deltaY > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1)) return;
    e.preventDefault();
    const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? scroller.clientHeight : 1);
    wheelTo = clamp((wheelTo ?? scroller.scrollTop) + px, 0, scroller.scrollHeight - scroller.clientHeight);
  }, { passive: false, signal });
  scroller.addEventListener('keydown', () => { wheelTo = null; }, { signal });
  scroller.addEventListener('touchstart', () => { wheelTo = null; }, { passive: true, signal });
  track.addEventListener('pointerdown', e => {
    track.setPointerCapture(e.pointerId);
    wheelTo = null;
    const y0 = e.clientY, s0 = scroller.scrollTop;
    const move = (ev: PointerEvent) => {
      scroller.scrollTop = s0 + ((ev.clientY - y0) * scroller.scrollHeight) / scroller.clientHeight;
    };
    track.addEventListener('pointermove', move, { signal });
    track.addEventListener('lostpointercapture', () => track.removeEventListener('pointermove', move), { once: true, signal });
  }, { signal });

  /* autoplay rests while someone is reading the panel */
  panel.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') reading = true; }, { signal });
  panel.addEventListener('pointerleave', () => { reading = false; lastAdvance = performance.now(); }, { signal });
  // no hover on touch, so give a reader time after each touch
  for (const type of ['touchstart', 'touchmove', 'touchend'] as const) {
    panel.addEventListener(type, () => { touchReadUntil = performance.now() + C.touchRead; }, { passive: true, signal });
  }
  document.addEventListener('visibilitychange', () => { lastAdvance = performance.now(); }, { signal });

  /* geometry */
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const isStack = stacked.matches, short = !isStack && H <= 500;
    const slots = isStack ? STACK : WIDE;
    // offsets, so the entrance transform does not change the measurement
    const titleBottom = intro.offsetTop + intro.offsetHeight;
    let foot: number, size: number;

    if (isStack) {
      foot = H - Math.max(14, H * 0.045);
      size = Math.min((foot - titleBottom - 28) / 1.015, W * 0.68);
    } else if (short) {
      foot = H - 18;
      // room above the front look for its pill, below the search and bag
      size = Math.min((foot - 76) / 1.035, W * 0.56);
    } else {
      foot = H * 0.838;
      size = Math.min(H * 0.658, W * 0.54);
      // on tall windows keep the queue centred under the title
      foot -= (H * 0.658 - size) * 0.3;
    }

    if (!isStack) {
      // the two looks under the title must stay clear of it, pill included
      const right = intro.offsetLeft + intro.offsetWidth;
      for (let s = 1; s < 5; s++) {
        const [x, f, h] = slots[s];
        if (x * W - size * h * 0.22 > right) continue;
        const room = foot - titleBottom - 8;
        const pillH = pill.offsetHeight || 22;
        size = Math.min(size, (room - pillH) / (h * 1.09 + f));
      }
    }
    size = Math.max(size, 80);
    G = { W, foot, size, slots, unit: size / 592 };

    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const it of items) {
      const [, , bw, bh] = it.look.box;
      it.h = (size * bh) / 1064;
      it.w = (it.h * bw) / bh;
      it.el.style.width = `${it.w}px`;
      it.el.style.height = `${it.h}px`;
      paint(it, Math.min(1, (it.h * dpr) / bh));
      it.el.style.zIndex = String(it.wrap && performance.now() - moveStart < END ? 1 : 10 - it.slot);
    }
    Array.from(dom.hits.children as HTMLCollectionOf<HTMLButtonElement>).forEach((b, s) => {
      const [x, f, h] = slots[s];
      const right = s ? ((slots[s - 1][0] + x) / 2) * W : W;
      const left = s < 4 ? ((slots[s + 1][0] + x) / 2) * W : 0;
      const bottom = foot - f * size + 8;
      const top = Math.max(bottom - h * size * 1.16 - 8, 52);
      Object.assign(b.style, { left: `${left}px`, width: `${right - left}px`, top: `${top}px`, height: `${bottom - top}px` });
    });
    fitPacks();
    drawThumb();
    render(performance.now());
  }

  function paint(it: Item, k: number) {
    if (!sheet || it.k === k) return;
    it.k = k;
    const [x, y, w, h] = it.look.box;
    const c = it.canvas;
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const g = c.getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(sheet, x, y, w, h, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-out';
    for (const poly of it.look.erase ?? []) {
      g.beginPath();
      poly.forEach(([px, py], i) => g[i ? 'lineTo' : 'moveTo']((px - x) * k, (py - y) * k));
      g.closePath();
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }

  /* frame */
  function render(now: number) {
    if (!G) return;
    const ms = now - moveStart;
    for (let i = 0; i < N; i++) {
      const it = items[i];
      const s = (it.now = drive ? driveState(drive, i, now) : stateAt(it, ms));
      if (drive) it.el.style.zIndex = String(s.z);
      const x = s.x * G.W - (it.w * s.h) / 2;
      const y = G.foot - s.f * G.size - it.h * s.h;
      it.el.style.transform = `translate3d(${x}px,${y}px,0) scale(${s.h})`;
      it.el.style.opacity = String(s.a);
      // blur is applied inside a scaled layer, so divide the scale back out
      it.el.style.filter = s.blur > 0.05 ? `blur(${(s.blur * G.unit) / Math.max(s.h, 0.4)}px)` : '';
    }

    const dt = Math.min(now - last, 64);
    const moving = ms >= T.pillOut && ms < T.pillIn;
    let wanted: Item | null = hover >= 0 ? items.find(i => i.slot === hover) ?? null : null;
    // until the old pill has collapsed it keeps riding on the look it was naming
    if (ms < T.pillOut && pillFor && wanted) wanted = pillFor;
    if (moving || (drive && (drive.held || Math.abs(drive.v) > 0.35))) wanted = null;
    if (wanted && wanted !== pillFor && pillA < 0.05) {
      pillFor = wanted;
      pill.textContent = wanted.look.name;
    }
    const show = wanted && wanted === pillFor;
    pillA = clamp(pillA + ((show ? 1 : -1) * dt) / T.pillFade);
    if (pillFor?.now) {
      const s = pillFor.now, w = pill.offsetWidth, h = pill.offsetHeight;
      const x = clamp(s.x * G.W - w / 2, 6, G.W - w - 6);
      const top = G.foot - s.f * G.size - pillFor.h * s.h;
      const y = Math.max(4, top - s.h * G.size * 0.035 - 6 - h);
      pill.style.transform = `translate3d(${x}px,${y}px,0) scaleY(${0.35 + 0.65 * smooth(pillA)})`;
    }
    pill.style.opacity = String(pillA);

    if (wheelTo !== null) {
      const at = scroller.scrollTop;
      const next = at + (wheelTo - at) * (1 - Math.exp(-dt / T.wheel));
      if (Math.abs(wheelTo - next) < 1) { scroller.scrollTop = wheelTo; wheelTo = null; }
      else scroller.scrollTop = next;
    }
    last = now;
  }

  function tick() {
    const now = performance.now();
    stepDrive(now);
    if (sheet && !reduced.matches) {
      const busy = drive || press || reading || document.hidden || now < touchReadUntil || panel.querySelector(':focus-visible');
      if (busy) lastAdvance = now;
      else if (now - lastAdvance >= T.every) go(1, now, true);
    }
    render(now);
    raf = requestAnimationFrame(tick);
  }

  /* text-only entrance */
  function reveal() {
    if (!root.classList.contains('intro-wait')) return;
    root.querySelectorAll('.reveal').forEach((el, i) => {
      const anim = el.animate(
        [{ opacity: 0, transform: 'translateY(45%)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 950, delay: i * 75, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
      );
      // failsafe: a throttled or hidden tab must never leave the text invisible
      later(() => anim.finish(), 2200);
    });
    root.classList.remove('intro-wait');
  }

  const load = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });

  /* start */
  if (!reduced.matches) {
    root.classList.add('intro-wait');
    later(() => root.classList.remove('intro-wait'), 2500);
  }
  layout();
  const stageObserver = new ResizeObserver(layout);
  stageObserver.observe(stage);
  const panelObserver = new ResizeObserver(() => { fitPacks(); drawThumb(); });
  panelObserver.observe(inner);
  document.fonts.ready.then(() => {
    if (disposed) return;
    layout();
    reveal();
  });
  (async () => {
    for (let attempt = 0; attempt < 3 && !sheet && !disposed; attempt++) {
      try { sheet = await load(IMG.men); }
      catch { await new Promise(r => setTimeout(r, 700)); }
    }
    if (!sheet || disposed) return;
    layout();
    stage.classList.add('ready');
    lastAdvance = performance.now();
  })();
  raf = requestAnimationFrame(tick);
  const visibility = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !raf) {
      last = lastAdvance = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!entry.isIntersecting && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  visibility.observe(root);

  const api: EngineApi = {
    go: slot => go(slot),
    hover: slot => { hover = slot; },
    unhover: slot => { if (hover === slot) hover = -1; },
    touched: () => { lastAdvance = performance.now(); },
    panelFilled: () => {
      wheelTo = null;
      scroller.scrollTop = 0;
      fitPacks();
      drawThumb();
      if (cards.style.opacity === '0') {
        cards.style.opacity = '';
        cards.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 30 });
      }
    },
  };

  const destroy = () => {
    disposed = true;
    cancelAnimationFrame(raf);
    visibility.disconnect();
    listeners.abort();
    stageObserver.disconnect();
    panelObserver.disconnect();
    timers.forEach(clearTimeout);
    clearTimeout(blankTimer);
    cards.style.opacity = '';
    root.classList.remove('intro-wait');
    stage.classList.remove('ready', 'dragging');
  };

  return { api, destroy };
}

/* ---------- component ---------- */

export default function Tarrow() {
  const { bag, setPanel, requestStyle } = useStore();
  const [front, setFront] = useState(0);
  const [shown, setShown] = useState({ look: 0 }); // an object, so every swap re-renders
  const bagCount = Object.values(bag).reduce((sum, quantity) => sum + quantity, 0);
  const [announcement, setAnnouncement] = useState('');

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const looksRef = useRef<HTMLDivElement>(null);
  const hitsRef = useRef<HTMLDivElement>(null);
  const engine = useRef<EngineApi | null>(null);

  useLayoutEffect(() => {
    setFront(0);
    setShown({ look: 0 });
    const { api, destroy } = createEngine(
      {
        root: rootRef.current!, stage: stageRef.current!, intro: introRef.current!, pill: pillRef.current!,
        panel: panelRef.current!, scroller: scrollRef.current!, inner: innerRef.current!, cards: cardsRef.current!,
        track: trackRef.current!, thumb: thumbRef.current!, looks: looksRef.current!, hits: hitsRef.current!,
      },
      {
        onFront: setFront,
        onPanel: look => setShown({ look }),
        onAnnounce: i => setAnnouncement(`${LOOKS[i].name}, ${LOOKS[i].pieces.length} pieces`),
      },
    );
    engine.current = api;
    return () => {
      engine.current = null;
      destroy();
    };
  }, []);

  useLayoutEffect(() => {
    engine.current?.panelFilled();
  }, [shown]);

  const pieces = LOOKS[shown.look].pieces;

  const requestPiece = (name: string) => {
    requestStyle(name);
    engine.current?.touched();
  };

  return (
    <div className="tarrow" ref={rootRef}>
      <div className="app">
        <section className="stage" ref={stageRef} aria-label="Work ’26 looks">
          <div className="plate" style={{ backgroundImage: `url("${IMG.plate}")` }} aria-hidden="true" />
          <header className="top">
            <div className="brand reveal" aria-label="TARROW">TARROW</div>
            <div className="tools">
              <button className="tool" type="button" aria-label="Search" onClick={() => setPanel('search')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <circle cx="10.3" cy="10.3" r="7.6" />
                  <path d="m16 16 6 6" />
                </svg>
              </button>
              <button className="tool" type="button" aria-label={`Bag, ${bagCount} item${bagCount === 1 ? '' : 's'}`} onClick={() => setPanel('bag')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4.5 7.5h15l1.3 15H3.2z" />
                  <path d="M8 10V5.8a4 4 0 0 1 8 0V10" />
                </svg>
                <span className="bag-count" hidden={bagCount === 0}>{bagCount}</span>
              </button>
            </div>
          </header>

          <div className="intro" ref={introRef}>
            <h1 className="title">
              <span className="line"><span className="reveal">Work <em>’26</em> Men</span></span>
            </h1>
            <p className="sub">
              <span className="line"><span className="reveal">Six looks, made for the job</span></span>
            </p>
          </div>

          <div className="looks" ref={looksRef} aria-hidden="true">
            {LOOKS.map(({ name, shadow: [centre, width] }) => (
              <div className="look" key={name}>
                <div className="shadow" style={{ left: `${(centre - width / 2) * 100}%`, width: `${width * 100}%` }} />
                <canvas />
              </div>
            ))}
          </div>

          <div ref={hitsRef}>
            {WIDE.slice(0, 5).map((_, slot) => {
              const { name } = LOOKS[(front + slot) % N];
              return (
                <button
                  key={slot}
                  className="hit"
                  type="button"
                  aria-label={slot ? `Show the ${name} look` : `${name}, current look`}
                  onPointerEnter={e => { if (e.pointerType !== 'touch') engine.current?.hover(slot); }}
                  onPointerLeave={() => engine.current?.unhover(slot)}
                  onFocus={e => { if (e.currentTarget.matches(':focus-visible')) engine.current?.hover(slot); }}
                  onBlur={() => engine.current?.unhover(slot)}
                  onClick={() => engine.current?.go(slot)}
                />
              );
            })}
          </div>

          <div className="pill" ref={pillRef} aria-hidden="true" />
        </section>

        <aside className="panel" ref={panelRef} aria-label="The full kit">
          <div className="scroll" ref={scrollRef} tabIndex={0}>
            <div className="inner" ref={innerRef}>
              <div className="head">
                <h2><span className="line"><span className="reveal">The full kit</span></span></h2>
                <span className="count reveal">{pieces.length} pieces</span>
              </div>
              <ul className="cards" ref={cardsRef}>
                {pieces.map(key => {
                  const [, name, desc] = PIECES[key];
                  return (
                    <li className="card" key={key}>
                      <div className="shot">
                        <div className="pack-box"><div className="pack" data-piece={key} /></div>
                        <button className="add" type="button" aria-label={`Request ${name}`} onClick={() => requestPiece(name)}>
                          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                            <path d="M2 10 10 2M3 2h7v7" />
                          </svg>
                        </button>
                      </div>
                      <div className="info">
                        <h3 className="name">{name}</h3>
                        <p className="desc">{desc}</p>
                        <p className="price">Request pricing</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <div className="track" ref={trackRef} aria-hidden="true">
            <div className="thumb" ref={thumbRef} />
          </div>
        </aside>

        <p className="sr" aria-live="polite">{announcement}</p>
      </div>
    </div>
  );
}
