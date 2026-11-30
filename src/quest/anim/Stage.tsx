/**
 * Scene / camera layer (MOTION_SPEC §2–3). A full-bleed painted plate per beat with
 * up to three depth layers plus a light pass: back (plate ×1.0), actors (rigs ×1.15),
 * front (foreground cut-out ×1.4), light (window shafts ×0.7, against the pan). The
 * camera is one transform per layer (scale + translate only):
 *  - each beat pushes (a new plate starts at 1.00), the intro pans 6% over 4.2 s;
 *  - a slow idle drift (1.00 ↔ 1.03 over 14 s, plus a small sway) runs on top, so the
 *    room never freezes while a sheet is up;
 *  - consequences push toward the speaking student or pull back with a board bloom.
 * Over the plate: tint, scrim, the handoff into the sheet (or the intro film), warm /
 * cool light, glass speech bubbles that pop and type their line (38 cps), the C3
 * mini-whiteboards and the glass caption. Reduced motion: fixed crops, no drift,
 * 200 ms crossfades, whole bubbles, static light tint.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { dur, ease, isReduced } from '../motion';
import type { Look, Plate } from '../art/manifest';
import type { PlayOpts, PuppetLike, RigAction } from '../rig/Puppet';
import { StandIn } from '../rig/StandIn';

export type Shot = 'enter' | 'intro' | 'show' | 'hero' | 'ask' | 'board' | 'group' | 'studentA' | 'studentB' | 'pull';
export type Light = 'neutral' | 'warm' | 'cool';
export type Who = 'teacher' | 'A' | 'B' | 'C' | 'D';
export interface Cue { key: string; steps: { who: Who | 'students'; action: RigAction; delay?: number; opts?: PlayOpts }[] }
export interface Bubble { who: Who; name: string; text: string; side?: 'start' | 'end' }
export interface Board { who: Who; name: string; text: string; rim: string; side: 'start' | 'end'; focus?: boolean }

/** Zoom, pan (% of the frame; + moves the picture toward the end edge in LTR) and the move's duration (s). */
type Cam = { z: number; px: number; py: number };
const SHOTS: Record<Shot, Cam & { d: number }> = {
  enter: { z: 1.08, px: 3, py: 0, d: 0.01 },
  intro: { z: 1.08, px: -3, py: 0, d: 4.2 },
  show: { z: 1.05, px: 0, py: 0, d: 5 },
  hero: { z: 1.05, px: 0, py: 0, d: 5 },
  ask: { z: 1.08, px: 0, py: 1, d: 1.2 },
  board: { z: 1.07, px: 0, py: 2, d: 1.4 },
  group: { z: 1.06, px: 0, py: -1, d: 1.2 },
  studentA: { z: 1.08, px: 3, py: -1, d: 0.6 },
  studentB: { z: 1.08, px: -3, py: -1, d: 0.6 },
  pull: { z: 1.02, px: 0, py: 0, d: 0.9 },
};
const DEPTH = { back: 1, actors: 1.15, front: 1.4, light: -0.7 } as const;
const SPOT: Record<Who, [number, number]> = { teacher: [322, 236], A: [96, 280], B: [176, 286], C: [256, 282], D: [36, 290] };
const STUDENTS: Who[] = ['A', 'B', 'C', 'D'];

interface Props {
  plate: Plate;
  height: number;
  shot: Shot;
  light: Light;
  handoff: 'sheet' | 'film' | 'none';
  filmHeight?: number;
  bubbles?: Bubble[];
  boards?: Board[];
  caption?: string;
  cue?: Cue;
  /** Dev harness only (`npm run dev` + ?rigs=1): flat stand-in rigs. Never in a production build. */
  rigs?: { teacher: Look; students: Look[] } | null;
  label: string;
  standInLabel?: string;
  topSafe: number;
  dir: 'ltr' | 'rtl';
}

/** A glass speech bubble: pops in (scale .9 → 1, spring 360 ms) and types its line at 38 cps. */
function SpeechBubble({ b, top }: { b: Bubble; top: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(() => (isReduced() ? b.text.length : 0));
  useEffect(() => {
    if (isReduced()) { setN(b.text.length); return; }
    const tl = gsap.timeline();
    tl.fromTo(el.current, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.36, ease: ease.spring, clearProps: 'transform,opacity' });
    const o = { v: 0 };
    tl.to(o, { v: b.text.length, duration: b.text.length / 38, ease: 'none', onUpdate: () => setN(Math.round(o.v)) }, 0.2);
    return () => { tl.kill(); };
  }, [b.text]);
  return (
    <div ref={el} className={'qs-bubble glass-l qs-bubble--' + (b.side ?? 'start')} style={{ top }} data-who={b.who} aria-label={b.name + ': ' + b.text}>
      <span className="qs-bubble__who" aria-hidden="true">{b.name}</span>
      <span aria-hidden="true">{b.text.slice(0, n)}</span><span className="qs-bubble__rest" aria-hidden="true">{b.text.slice(n)}</span>
    </div>
  );
}

export function Stage({ plate, height, shot, light, handoff, filmHeight, bubbles = [], boards = [], caption, cue, rigs, label, standInLabel, topSafe, dir }: Props) {
  const layers = useRef<Record<string, HTMLDivElement | null>>({});
  const cam = useRef<Cam>({ z: 1, px: 0, py: 0 });
  const drift = useRef({ z: 0, x: 0 });
  const warm = useRef<HTMLDivElement>(null);
  const cool = useRef<HTMLDivElement>(null);
  const bloom = useRef<HTMLDivElement>(null);
  const puppets = useRef<Partial<Record<Who, PuppetLike | null>>>({});
  const boardsRef = useRef<HTMLDivElement>(null);
  const lastSrc = useRef(plate.src);
  const [imgs, setImgs] = useState<{ key: number; p: Plate }[]>([{ key: 0, p: plate }]);
  const imgKey = useRef(0);
  const sign = dir === 'rtl' ? -1 : 1;

  const apply = () => {
    const c = cam.current, d = drift.current;
    const z = c.z * (1 + d.z), px = (c.px * sign + d.x), py = c.py;
    for (const [name, el] of Object.entries(layers.current)) {
      if (!el) continue;
      const f = DEPTH[name as keyof typeof DEPTH];
      const s = name === 'light' ? 1 : 1 + (z - 1) * f;
      el.style.transform = `translate3d(${(px * f).toFixed(3)}%, ${(py * f).toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
    }
  };

  // camera: a new plate starts the beat at 1.00 (a consequence pull starts pushed in), then moves to the shot
  useEffect(() => {
    const to = SHOTS[shot];
    if (isReduced()) { cam.current = { z: to.z, px: to.px, py: to.py }; drift.current = { z: 0, x: 0 }; apply(); return; }
    if (lastSrc.current !== plate.src) {
      lastSrc.current = plate.src;
      cam.current = shot === 'pull' ? { z: 1.08, px: 0, py: 0 } : shot === 'enter' ? { ...SHOTS.enter } : { z: 1, px: 0, py: 0 };
    }
    const tw = gsap.to(cam.current, { z: to.z, px: to.px, py: to.py, duration: to.d, ease: ease.io, onUpdate: apply });
    return () => { tw.kill(); };
  }, [shot, plate.src]); // eslint-disable-line react-hooks/exhaustive-deps

  // idle drift: 1.00 ↔ 1.03 over 14 s and a ±0.8% sway, always on (off under reduced motion)
  useEffect(() => {
    if (isReduced()) return;
    const a = gsap.to(drift.current, { z: 0.03, duration: 7, ease: ease.breath, yoyo: true, repeat: -1, onUpdate: apply });
    const b = gsap.fromTo(drift.current, { x: -0.8 }, { x: 0.8, duration: 9, ease: ease.breath, yoyo: true, repeat: -1 });
    return () => { a.kill(); b.kill(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // plate crossfade between beats
  useEffect(() => {
    if (imgs[imgs.length - 1].p.src === plate.src && imgs[imgs.length - 1].p.x === plate.x) return;
    const key = ++imgKey.current;
    setImgs((l) => [...l.slice(-1), { key, p: plate }]);
    const t = window.setTimeout(() => setImgs((l) => l.filter((x) => x.key === key)), (isReduced() ? 200 : 600) + 50);
    return () => window.clearTimeout(t);
  }, [plate.src, plate.x]); // eslint-disable-line react-hooks/exhaustive-deps

  // consequence light: warm (soft-light, 700 ms) + board bloom (0 → 1 → .6) / cool (multiply 18%, 600 ms); static when reduced
  useEffect(() => {
    const r = isReduced();
    gsap.to(warm.current, { opacity: light === 'warm' ? 1 : 0, duration: r ? 0.01 : light === 'warm' ? dur.light : 0.5, ease: ease.io });
    gsap.to(cool.current, { opacity: light === 'cool' ? 1 : 0, duration: r ? 0.01 : light === 'cool' ? dur.lightCool : 0.5, ease: ease.io });
    gsap.killTweensOf(bloom.current);
    if (light !== 'warm') gsap.to(bloom.current, { opacity: 0, duration: r ? 0.01 : 0.5 });
    else if (r) gsap.set(bloom.current, { opacity: 0.6 });
    else gsap.timeline().to(bloom.current, { opacity: 1, duration: 0.35, ease: ease.io, delay: 0.2 }).to(bloom.current, { opacity: 0.6, duration: 0.5, ease: ease.io });
  }, [light]);

  // mini-whiteboards write on (700 ms each, staggered 400 ms)
  useEffect(() => {
    if (!boardsRef.current || isReduced()) return;
    const lines = boardsRef.current.querySelectorAll('.qs-mb__line');
    gsap.fromTo(lines, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, stagger: 0.4, ease: 'none', delay: 0.3, clearProps: 'clipPath' });
  }, [boards.map((b) => b.text).join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  // cues → rigs (no rigs: the painted plate and the camera carry the acting)
  useEffect(() => {
    if (!cue) return;
    const timers: number[] = [];
    for (const st of cue.steps) {
      const who = st.who === 'students' ? STUDENTS : [st.who];
      who.forEach((w, i) => {
        const run = () => { puppets.current[w]?.play(st.action, { dir: w === 'teacher' ? -1 : 1, ...st.opts }); };
        const delay = isReduced() ? 0 : ((st.delay ?? 0) + (st.who === 'students' ? i * 0.15 : 0)) * 1000;
        if (delay) timers.push(window.setTimeout(run, delay)); else run();
      });
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [cue?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = (id: string, p: PuppetLike | null) => {
    puppets.current[id as Who] = p;
    if (p && id === 'teacher' && shot === 'enter') p.play('walkTo', { from: 160, to: 0 });
  };

  // boards sit under the HUD; a bubble never covers a board: it goes to the opposite side, 12 px below the boards
  const boardTop = (i: number) => Math.max(topSafe + 80, Math.round(height * 0.32)) + i * 24;
  const BOARD_H = 86;
  const bubbleTop = boards.length ? boardTop(boards.length - 1) + BOARD_H + 12 : Math.max(topSafe + 84, Math.round(height * 0.3));
  const boardSides = new Set(boards.map((b) => b.side));
  return (
    <div className={'qs-stage' + (height ? '' : ' is-full')} role="img" aria-label={label} data-light={light} data-shot={shot} style={height ? { height } : undefined}>
      <div className="qs-layer qs-layer--back" ref={(e) => { layers.current.back = e; }}>
        {imgs.map(({ key, p }, i) => (
          <img key={key} className={'qs-plate' + (i === imgs.length - 1 ? ' is-in' : ' is-out')} src={p.src} alt="" draggable={false}
            style={{ objectPosition: `${p.x}% ${p.y}%` }} />
        ))}
      </div>
      <div className="qs-layer qs-layer--actors" ref={(e) => { layers.current.actors = e; }}>
        {import.meta.env.DEV && rigs && (
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            {STUDENTS.map((w, i) => (
              <g key={w} transform={`translate(${SPOT[w][0]} ${SPOT[w][1]}) scale(.62)`}><StandIn id={w} look={rigs.students[i % rigs.students.length]} seated onReady={ready} /></g>
            ))}
            <g transform={`translate(${SPOT.teacher[0]} ${SPOT.teacher[1]}) scale(-.82 .82)`}><StandIn id="teacher" look={rigs.teacher} onReady={ready} /></g>
          </svg>
        )}
      </div>
      <div className="qs-layer qs-layer--front" ref={(e) => { layers.current.front = e; }} />
      <div className="qs-layer qs-layer--light" ref={(e) => { layers.current.light = e; }} aria-hidden="true" />
      <div className="qs-tint" aria-hidden="true" />
      <div className="qs-light qs-light--warm" ref={warm} aria-hidden="true" />
      <div className="qs-bloom" ref={bloom} aria-hidden="true" />
      <div className="qs-light qs-light--cool" ref={cool} aria-hidden="true" />
      <div className="qs-scrim" aria-hidden="true" />
      {handoff === 'sheet' && <div className="qs-handoff" aria-hidden="true" />}
      {handoff === 'film' && <div className="qs-film" aria-hidden="true" style={{ height: filmHeight }} />}
      {caption && <div className="qs-capglass glass" key={caption} style={{ top: topSafe + 84 }}>{caption}</div>}
      {!!boards.length && (
        <div className="qs-mbs" ref={boardsRef}>
          {boards.map((b, i) => (
            <div key={b.who} className={'qs-mb-wrap qs-mb-wrap--' + b.side + (b.focus ? ' is-focus' : '')} style={{ top: boardTop(i) }} data-who={b.who}>
              <div className="qs-mb" dir="auto" style={{ borderColor: b.rim }}>{b.text.split('\n').map((l, k) => <span key={k} className="qs-mb__line">{l}</span>)}</div>
              <span className="qs-tag glass-l">{b.name}</span>
            </div>
          ))}
        </div>
      )}
      <div className="qs-bubbles" aria-live="polite">
        {bubbles.map((b) => {
          const side = boards.length && boardSides.size === 1 && boardSides.has(b.side ?? 'start') ? (b.side === 'end' ? 'start' : 'end') : b.side;
          return <SpeechBubble key={b.who + b.text} b={{ ...b, side }} top={bubbleTop} />;
        })}
      </div>
      {standInLabel && plate.standIn && <span className="qs-standin">{standInLabel}</span>}
      <div className="qs-grain" aria-hidden="true" />
    </div>
  );
}
