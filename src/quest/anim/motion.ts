/**
 * Motion settings for the quest (GSAP by default; Rive can replace the puppet layer
 * later). One switch for reduced motion: the OS setting or the player's setting.
 * Timings are named here so Layla's MOTION_SPEC can retune them in one place.
 */
import { gsap } from 'gsap';

let reduced = false;
const media = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export function setReducedMotion(v: boolean | undefined) {
  reduced = !!v || media();
  try { document.documentElement.classList.toggle('qs-reduce', reduced); } catch { /* ignore */ }
  gsap.globalTimeline.timeScale(1);
}
export const isReduced = () => reduced;

/** QA: ?motion=fast plays everything 8x (e2e), ?motion=off is reduced. */
export const speed = (() => { try { const m = new URLSearchParams(window.location.search).get('motion'); return m === 'fast' ? 8 : 1; } catch { return 1; } })();
if (speed !== 1) gsap.globalTimeline.timeScale(speed);

/** Named timings (seconds) from the motion spec. */
export const T = {
  camera: 1.1,
  walk: 1.6,
  gesture: 0.6,
  beat: 2.4,
  deal: 0.45,
  stagger: 0.08,
  consequence: 1.2,
  countUp: 1.0,
  stamp: 0.5,
};
export const ease = { camera: 'power2.inOut', ui: 'power3.out', spring: 'back.out(1.7)' };

/** Wait in story time (scaled by ?motion=fast; instant when reduced motion). */
export const wait = (s: number) => new Promise<void>((res) => { if (reduced) { res(); return; } window.setTimeout(res, (s * 1000) / speed); });
