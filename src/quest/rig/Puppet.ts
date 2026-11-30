/**
 * Character rig (docs/quest/art/MOTION_SPEC.md §5). Game code only talks to the
 * `PuppetLike` interface, so a RivePuppet (state machine `Main`: walk, talk, lookX,
 * point, nod, raise, confused, aha, smile, reduced) can replace this GSAP puppet
 * later without touching anything above the rig layer.
 *
 *   const p = new Puppet(rootEl, map)   // map = parts/<ID>/map.json, or omit to adopt existing parts
 *   p.idle()                            // breath + blink scheduler
 *   p.play('point' | 'nod' | 'raise' | 'confused' | 'headTurn' | 'walkTo' | 'talk' | 'aha' | 'smile', opts) → gsap Timeline
 *   p.pose(name)                        // reduced motion: the final pose, no tween
 *   p.lookAt(x, y), p.destroy()
 *
 * Parts follow the shared skeleton (§5.1): root → torso → head (eyes, brows, mouth
 * swaps) and upper_arm_R → forearm_R → hand_R, upper_arm_L → forearm_L → hand_L,
 * foot_L / foot_R. A part is any element with data-part="<name>" whose local origin is
 * its pivot: painted parts are built from map.json as nested <div><img> layers with
 * transform-origin at the pivot; the SVG stand-in (StandIn.tsx) draws each part around
 * (0,0). Swaps are children with data-v="<state>" inside a data-swap part. Transforms
 * only (rotate / translate / scale), no filters, so every layer stays composited.
 */
import { gsap } from 'gsap';
import { dur, ease, isReduced } from '../motion';

export type RigAction = 'point' | 'nod' | 'raise' | 'confused' | 'headTurn' | 'walkTo' | 'talk' | 'aha' | 'smile' | 'think' | 'rest';
export interface PlayOpts { dir?: 1 | -1; from?: number; to?: number; text?: string; cps?: number; small?: boolean; hold?: number }

export interface PuppetLike {
  idle(): void;
  play(name: RigAction, opts?: PlayOpts): gsap.core.Timeline;
  pose(name: RigAction | 'rest'): void;
  lookAt(x: number, y: number): void;
  destroy(): void;
}

/** parts/<ID>/map.json (ART_BRIEF §4): part rects on the sheet, pivots in part pixels, parent links. */
export interface RigMap {
  id: string;
  sheet?: string;
  parts: Record<string, { src: string; size: [number, number]; pivot: [number, number]; parent?: string; at?: [number, number]; z?: number; swap?: string; v?: string }>;
}

type Bone = { x: number; y: number; r: number; sx: number; sy: number };
const BONES = ['root', 'torso', 'head', 'upper_arm_R', 'forearm_R', 'hand_R', 'upper_arm_L', 'forearm_L', 'hand_L', 'foot_L', 'foot_R'] as const;
type BoneName = (typeof BONES)[number];
const DEFAULT_SWAPS: Record<string, string> = { eyes: 'open', brows: 'neutral', mouth: 'rest', hand_R: 'open', hand_L: 'relaxed', foot_L: 'A', foot_R: 'A' };
const LIMIT: Partial<Record<BoneName, [number, number]>> = { head: [-18, 18], upper_arm_R: [-160, 40], upper_arm_L: [-160, 40], forearm_R: [-120, 5], forearm_L: [-120, 5], torso: [-4, 4] };

/** Characters → visemes (§5.2): vowels → AE/O, b/m/p → MBP, f/v → FV, space/punct → rest; Arabic via a small table. */
export function visemes(text: string): string[] {
  return [...text].map((c) => {
    const l = c.toLowerCase();
    if (/[aeiy]/.test(l) || /[اىيأإآ]/.test(c)) return 'AE';
    if (/[ou]/.test(l) || /[وؤ]/.test(c)) return 'O';
    if (/[bmp]/.test(l) || /[بم]/.test(c)) return 'MBP';
    if (/[fv]/.test(l) || /[ف]/.test(c)) return 'FV';
    if (/[\s.,!?؟،:;«»"“”]/.test(c)) return 'rest';
    return 'AE';
  });
}

/** A seeded 0..1 from a string (per-character breath period and phase, so the class never breathes in unison). */
const seeded = (s: string, k: number) => { let h = 2166136261 ^ k; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };

export class Puppet implements PuppetLike {
  private root: Element;
  private el: Partial<Record<string, Element>> = {};
  private b = {} as Record<BoneName, Bone>;
  private idleTl: gsap.core.Timeline | null = null;
  private blinkCall: gsap.core.Tween | null = null;
  private live = new Set<gsap.core.Animation>();
  private id: string;

  constructor(rootEl: Element, map?: RigMap) {
    this.root = rootEl;
    this.id = map?.id ?? rootEl.getAttribute('data-rig') ?? 'rig';
    if (map) this.build(map);
    rootEl.querySelectorAll('[data-part]').forEach((e) => { this.el[e.getAttribute('data-part')!] = e; });
    if (!this.el.root) this.el.root = rootEl;
    for (const n of BONES) this.b[n] = { x: 0, y: 0, r: 0, sx: 1, sy: 1 };
    for (const [k, v] of Object.entries(DEFAULT_SWAPS)) this.swap(k, v);
  }

  /** Painted parts: nested absolutely positioned layers, transform-origin at each pivot. */
  private build(map: RigMap) {
    const made: Record<string, HTMLElement> = {};
    const order = Object.entries(map.parts).sort((a, b) => (a[1].z ?? 0) - (b[1].z ?? 0));
    for (const [name, p] of order) {
      if (p.swap) continue;
      const d = document.createElement('div');
      d.setAttribute('data-part', name);
      d.style.cssText = `position:absolute;left:${(p.at?.[0] ?? 0) - p.pivot[0]}px;top:${(p.at?.[1] ?? 0) - p.pivot[1]}px;width:${p.size[0]}px;height:${p.size[1]}px;transform-origin:${p.pivot[0]}px ${p.pivot[1]}px`;
      if (p.src) { const img = document.createElement('img'); img.src = p.src; img.alt = ''; img.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; d.appendChild(img); }
      made[name] = d;
    }
    for (const [name, p] of Object.entries(map.parts)) {
      if (p.swap) {
        const host = made[p.swap] ?? (() => { const d = document.createElement('div'); d.setAttribute('data-part', p.swap!); d.setAttribute('data-swap', ''); made[p.swap!] = d; return d; })();
        host.setAttribute('data-swap', '');
        const img = document.createElement('img'); img.src = p.src; img.alt = ''; img.setAttribute('data-v', p.v ?? name);
        img.style.cssText = `position:absolute;left:${(p.at?.[0] ?? 0) - p.pivot[0]}px;top:${(p.at?.[1] ?? 0) - p.pivot[1]}px;width:${p.size[0]}px;height:${p.size[1]}px`;
        host.appendChild(img);
      }
    }
    for (const [name, d] of Object.entries(made)) {
      const parent = map.parts[name]?.parent;
      (parent && made[parent] ? made[parent] : this.root).appendChild(d);
    }
  }

  private apply(n: BoneName) {
    const e = this.el[n];
    if (!e) return;
    const s = this.b[n];
    if (e instanceof SVGElement) {
      const base = e.getAttribute('data-base') ?? '';
      e.setAttribute('transform', `${base} translate(${s.x} ${s.y}) rotate(${s.r}) scale(${s.sx} ${s.sy})`);
    } else (e as HTMLElement).style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.r}deg) scale(${s.sx},${s.sy})`;
  }

  /** A tween on one bone (clamped to the §5.1 limits). */
  private tw(n: BoneName, vars: Partial<Bone> & { duration: number; ease?: string; yoyo?: boolean; repeat?: number }) {
    const lim = LIMIT[n];
    if (lim && vars.r !== undefined) vars.r = Math.max(lim[0], Math.min(lim[1], vars.r));
    return gsap.to(this.b[n], { ...vars, onUpdate: () => this.apply(n) });
  }

  private swap(part: string, v: string) {
    const e = this.el[part];
    if (!e || !e.hasAttribute('data-swap')) return;
    const kids = Array.prototype.filter.call(e.children, (c: Element) => c.hasAttribute('data-v')) as HTMLElement[];
    const found = kids.some((c) => c.getAttribute('data-v') === v);
    kids.forEach((c, i) => { c.style.display = (found ? c.getAttribute('data-v') === v : i === 0) ? '' : 'none'; });
    e.setAttribute('data-state', v);
  }
  private sw = (tl: gsap.core.Timeline, part: string, v: string, at: number | string) => tl.call(() => this.swap(part, v), undefined, at);

  private track<T extends gsap.core.Animation>(a: T): T { this.live.add(a); a.eventCallback('onComplete', () => this.live.delete(a)); return a; }

  idle() {
    this.idleTl?.kill(); this.blinkCall?.kill();
    const blink = () => {
      const tl = gsap.timeline();
      this.sw(tl, 'eyes', 'half', 0); this.sw(tl, 'eyes', 'closed', 0.04); this.sw(tl, 'eyes', 'half', 0.09); this.sw(tl, 'eyes', 'open', 0.13);
      if (Math.random() < 1 / 6) { this.sw(tl, 'eyes', 'closed', 0.22); this.sw(tl, 'eyes', 'open', 0.31); }
      const next = isReduced() ? 8 + Math.random() * 4 : 2.5 + Math.random() * 3.5;
      this.blinkCall = gsap.delayedCall(next, blink);
    };
    this.blinkCall = gsap.delayedCall(1 + seeded(this.id, 2) * 3, blink);
    if (isReduced()) return; // blink is kept (not a vestibular trigger); breathing is off
    const period = 3.6 + seeded(this.id, 1) * 0.8;
    const tl = gsap.timeline({ repeat: -1, yoyo: true, delay: seeded(this.id, 3) * period });
    tl.add(this.tw('torso', { sy: 1.012, duration: period / 2, ease: ease.breath }), 0)
      .add(this.tw('head', { y: -1.2, duration: period / 2, ease: ease.breath }), 0)
      .add(this.tw('upper_arm_R', { r: 0.6, duration: period / 2, ease: ease.breath }), 0)
      .add(this.tw('upper_arm_L', { r: -0.6, duration: period / 2, ease: ease.breath }), 0);
    this.idleTl = tl;
  }

  play(name: RigAction, o: PlayOpts = {}): gsap.core.Timeline {
    if (isReduced() && name !== 'walkTo') { this.pose(name, o); return gsap.timeline(); }
    const tl = gsap.timeline();
    const d = o.dir ?? 1;
    switch (name) {
      case 'walkTo': {
        const from = o.from ?? -160, to = o.to ?? 0;
        if (isReduced()) { this.b.root.x = to; this.apply('root'); gsap.fromTo(this.el.root as Element, { opacity: 0 }, { opacity: 1, duration: 0.2 }); break; }
        this.b.root.x = from; this.apply('root');
        const T = dur.walk, steps = Math.round(T / 0.33);
        tl.add(this.tw('root', { x: to, duration: T, ease: 'power1.inOut' }), 0);
        for (let i = 0; i < steps; i++) {
          const t = i * 0.33, s = i % 2 ? 1 : -1;
          tl.add(this.tw('root', { y: -3, duration: 0.165, ease: ease.breath, yoyo: true, repeat: 1 }), t);
          tl.add(this.tw('torso', { r: 1.2 * s, duration: 0.33, ease: ease.breath }), t);
          tl.add(this.tw('upper_arm_R', { r: 8 * s, duration: 0.33, ease: ease.breath }), t);
          tl.add(this.tw('upper_arm_L', { r: -3 * s, duration: 0.33, ease: ease.breath }), t);
          this.sw(tl, 'foot_L', s > 0 ? 'B' : 'A', t); this.sw(tl, 'foot_R', s > 0 ? 'A' : 'B', t);
        }
        tl.add(this.tw('head', { r: 6 * d, duration: 0.4, ease: ease.io }), T * 0.7);
        tl.add(this.tw('torso', { r: 0, duration: 0.26, ease: ease.spring }), T);
        tl.add(this.tw('upper_arm_R', { r: 0, duration: 0.26, ease: ease.spring }), T);
        tl.add(this.tw('upper_arm_L', { r: 0, duration: 0.26, ease: ease.spring }), T);
        tl.add(this.tw('head', { r: 0, duration: 0.3 }), T + 0.2);
        break;
      }
      case 'point':
        this.sw(tl, 'hand_R', 'point', 0.12); this.sw(tl, 'eyes', d > 0 ? 'look_r' : 'look_l', 0);
        tl.add(this.tw('upper_arm_R', { r: -62, duration: 0.42, ease: ease.out }), 0)
          .add(this.tw('forearm_R', { r: -10, duration: 0.42, ease: ease.out }), 0)
          .add(this.tw('head', { r: 12 * d, duration: 0.38, ease: ease.io }), 0.08)
          .add(this.tw('upper_arm_R', { r: -70, duration: 0.16, yoyo: true, repeat: 1, ease: ease.io }), 0.6);
        break;
      case 'nod': {
        const a = o.small ? 3 : 7;
        this.sw(tl, 'eyes', 'half', 0.1);
        tl.add(this.tw('head', { r: a, duration: (o.small ? 0.38 : 0.52) * 0.4, ease: ease.io }), 0)
          .add(this.tw('head', { r: -2, duration: (o.small ? 0.38 : 0.52) * 0.35, ease: ease.io }))
          .add(this.tw('head', { r: 0, duration: (o.small ? 0.38 : 0.52) * 0.25, ease: ease.io }));
        this.sw(tl, 'eyes', 'open', '>');
        break;
      }
      case 'raise':
        this.sw(tl, 'hand_R', 'raised', 0.2);
        tl.add(this.tw('upper_arm_R', { r: -150, duration: 0.48, ease: ease.out }), 0)
          .add(this.tw('forearm_R', { r: -20, duration: 0.48, ease: ease.out }), 0)
          .add(this.tw('torso', { r: 2 * d, duration: 0.48, ease: ease.out }), 0)
          .add(this.tw('upper_arm_R', { r: -146, duration: 0.22, ease: ease.settle }), 0.48)
          .add(this.tw('hand_R', { r: 4, duration: 0.18, yoyo: true, repeat: 3, ease: ease.breath }), 0.7);
        break;
      case 'confused':
        this.sw(tl, 'brows', 'knit', 0); this.sw(tl, 'mouth', 'hmm', 0.1); this.sw(tl, 'eyes', d > 0 ? 'look_r' : 'look_l', 0); this.sw(tl, 'eyes', 'look_up', 0.35);
        tl.add(this.tw('head', { r: 9 * d, y: 3, duration: 0.6, ease: ease.io }), 0);
        tl.to({}, { duration: o.hold ?? 1.2 });
        break;
      case 'headTurn':
        this.sw(tl, 'eyes', d > 0 ? 'look_r' : 'look_l', 0);
        tl.add(this.tw('head', { r: 13 * d, x: 4 * d, duration: 0.38, ease: ease.io }), 0.08);
        break;
      case 'talk': {
        const v = visemes(o.text ?? '');
        const step = 1 / (o.cps ?? 38);
        v.forEach((x, i) => this.sw(tl, 'mouth', x, i * step));
        for (let i = 0; i * step < v.length * step; i += 4) tl.add(this.tw('head', { r: (i % 8 ? 1.5 : -1.5), duration: 0.18, yoyo: true, repeat: 1, ease: ease.breath }), i * step);
        this.sw(tl, 'mouth', 'rest', v.length * step);
        break;
      }
      case 'aha':
        this.sw(tl, 'eyes', 'open', 0); this.sw(tl, 'brows', 'raised', 0); this.sw(tl, 'mouth', 'smile', 0.2);
        tl.add(this.tw('head', { r: 0, y: -2, duration: 0.4, ease: ease.spring }), 0);
        break;
      case 'smile':
        this.sw(tl, 'mouth', 'smile', 0); this.sw(tl, 'brows', 'neutral', 0);
        tl.add(this.tw('head', { y: -1, duration: 0.3, ease: ease.out }), 0);
        break;
      case 'think':
        this.sw(tl, 'eyes', 'look_up', 0); this.sw(tl, 'hand_R', 'open', 0);
        tl.add(this.tw('upper_arm_R', { r: -110, duration: 0.5, ease: ease.out }), 0)
          .add(this.tw('forearm_R', { r: -100, duration: 0.5, ease: ease.out }), 0)
          .add(this.tw('head', { r: -6 * d, duration: 0.5, ease: ease.io }), 0);
        break;
      case 'rest':
        for (const n of BONES) if (n !== 'root') tl.add(this.tw(n, { r: 0, x: 0, y: 0, sx: 1, sy: 1, duration: 0.36, ease: ease.io }), 0);
        for (const [k, v] of Object.entries(DEFAULT_SWAPS)) this.sw(tl, k, v, 0.1);
        break;
    }
    return this.track(tl);
  }

  /** Reduced motion: jump to the action's final pose (the caller crossfades). */
  pose(name: RigAction | 'rest', o: PlayOpts = {}) {
    const d = o.dir ?? 1;
    const set = (n: BoneName, v: Partial<Bone>) => { Object.assign(this.b[n], v); this.apply(n); };
    const P: Record<string, () => void> = {
      point: () => { set('upper_arm_R', { r: -62 }); set('forearm_R', { r: -10 }); set('head', { r: 12 * d }); this.swap('hand_R', 'point'); },
      nod: () => { set('head', { r: 0 }); this.swap('eyes', 'open'); },
      raise: () => { set('upper_arm_R', { r: -146 }); set('forearm_R', { r: -20 }); this.swap('hand_R', 'raised'); },
      confused: () => { set('head', { r: 9 * d, y: 3 }); this.swap('brows', 'knit'); this.swap('mouth', 'hmm'); this.swap('eyes', 'look_up'); },
      headTurn: () => { set('head', { r: 13 * d, x: 4 * d }); },
      aha: () => { set('head', { r: 0, y: -2 }); this.swap('brows', 'raised'); this.swap('mouth', 'smile'); this.swap('eyes', 'open'); },
      smile: () => { this.swap('mouth', 'smile'); },
      think: () => { set('upper_arm_R', { r: -110 }); set('forearm_R', { r: -100 }); set('head', { r: -6 * d }); this.swap('eyes', 'look_up'); },
      talk: () => { this.swap('mouth', 'rest'); },
      walkTo: () => { set('root', { x: o.to ?? 0 }); },
      rest: () => { for (const n of BONES) if (n !== 'root') set(n, { r: 0, x: 0, y: 0, sx: 1, sy: 1 }); for (const [k, v] of Object.entries(DEFAULT_SWAPS)) this.swap(k, v); },
    };
    P[name]?.();
  }

  lookAt(x: number, y: number) {
    const r = this.root.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * 0.2);
    this.swap('eyes', dy < -Math.abs(dx) ? 'look_up' : dx > 8 ? 'look_r' : dx < -8 ? 'look_l' : 'open');
    if (!isReduced()) this.track(this.tw('head', { r: Math.max(-12, Math.min(12, dx / 20)), duration: 0.38, ease: ease.io }));
  }

  destroy() {
    this.idleTl?.kill(); this.blinkCall?.kill();
    this.live.forEach((a) => a.kill()); this.live.clear();
    gsap.killTweensOf(Object.values(this.b));
  }
}

/** Runtime switch (§5.3): 'rive' falls back to the GSAP puppet until RivePuppet ships (and whenever WASM init fails). */
export function createPuppet(root: Element, map?: RigMap, runtime: 'gsap' | 'rive' = 'gsap'): PuppetLike {
  void runtime;
  return new Puppet(root, map);
}
