/**
 * Motion tokens (docs/quest/art/MOTION_SPEC.md §1), mirrored as CSS custom
 * properties in theme.css (--q-ease-*, --q-dur-*). One switch for reduced
 * motion: the OS setting or the player's setting (html.qs-reduce).
 * QA: ?motion=fast plays everything 8x (e2e), ?motion=off is reduced.
 */
import { gsap } from 'gsap';

/** Easings: CSS strings for transitions, GSAP names for timelines. */
export const ease = {
  out: 'expo.out',
  io: 'power2.inOut',
  breath: 'sine.inOut',
  spring: 'back.out(1.6)',
  settle: 'elastic.out(1, 0.55)',
} as const;
export const easeCss = {
  out: 'cubic-bezier(.16, 1, .3, 1)',
  io: 'cubic-bezier(.65, 0, .35, 1)',
  breath: 'cubic-bezier(.37, 0, .63, 1)',
} as const;

/** Durations in seconds. */
export const dur = {
  tap: 0.12,
  ui: 0.22,
  card: 0.42,
  reveal: 0.64,
  light: 0.7,
  lightCool: 0.6,
  camera: 1.1,
  cameraLong: 1.4,
  beat: 3.2,
  breath: 4,
  stagger: 0.07,
  count: 0.8,
  fill: 0.9,
  stamp: 0.36,
  sheen: 0.7,
  line: 0.28,
  unlink: 0.2,
  walk: 2.6,
  glide: 0.9,
} as const;

let reduced = false;
const media = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export function setReducedMotion(v: boolean | undefined) {
  reduced = !!v || media();
  try { document.documentElement.classList.toggle('qs-reduce', reduced); } catch { /* ignore */ }
}
export const isReduced = () => reduced;

export const speed = (() => { try { const m = new URLSearchParams(window.location.search).get('motion'); return m === 'fast' ? 8 : 1; } catch { return 1; } })();
if (speed !== 1) gsap.globalTimeline.timeScale(speed);

/** Wait in story time (scaled by ?motion=fast; instant with reduced motion). */
export const wait = (s: number) => new Promise<void>((res) => { if (reduced) { res(); return; } window.setTimeout(res, (s * 1000) / speed); });
