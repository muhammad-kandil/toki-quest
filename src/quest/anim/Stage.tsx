/**
 * Scene / camera layer (MOTION_SPEC §2–3). A full-bleed painted plate per beat with
 * up to three depth layers plus a light pass: back (plate ×1.0), actors (rigs ×1.15),
 * front (foreground cut-out ×1.4), light (window shafts ×0.7, against the pan). The
 * camera is one transform per layer (scale + translate only). Over the plate: the
 * STYLE_GUIDE tint, top scrim, the handoff into the sheet (or the intro film), the
 * consequence light (warm / cool), glass speech bubbles, the C3 mini-whiteboards and
 * the glass caption. Plates crossfade between beats. Reduced motion: fixed crops,
 * 200 ms crossfades, static light tint.
 */
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { dur, ease, isReduced } from '../motion';
import type { Look, Plate } from '../art/manifest';
import type { PlayOpts, PuppetLike, RigAction } from '../rig/Puppet';
import { StandIn } from '../rig/StandIn';

export type Shot = 'wide' | 'hero' | 'board' | 'class' | 'studentA' | 'studentB' | 'group' | 'pull' | 'enter';
export type Light = 'neutral' | 'warm' | 'cool';
export type Who = 'teacher' | 'A' | 'B' | 'C' | 'D';
export interface Cue { key: string; steps: { who: Who | 'students'; action: RigAction; delay?: number; opts?: PlayOpts }[] }
export interface Bubble { who: Who; name: string; text: string; side?: 'start' | 'end' }
export interface Board { who: Who; name: string; text: string; rim: string; side: 'start' | 'end'; focus?: boolean }

/** focus x / y (0..1 of the plate), zoom and the move's duration (s). */
const SHOTS: Record<Shot, { x: number; y: number; z: number; d: number }> = {
  enter: { x: 0.35, y: 0.5, z: 1.12, d: 0.01 },
  wide: { x: 0.5, y: 0.5, z: 1.0, d: 4.2 },
  hero: { x: 0.55, y: 0.45, z: 1.05, d: 5 },
  board: { x: 0.5, y: 0.35, z: 1.07, d: 1.4 },
  class: { x: 0.46, y: 0.55, z: 1.04, d: 4 },
  studentA: { x: 0.32, y: 0.6, z: 1.08, d: 1.1 },
  studentB: { x: 0.68, y: 0.6, z: 1.08, d: 1.1 },
  group: { x: 0.5, y: 0.6, z: 1.06, d: 1.2 },
  pull: { x: 0.5, y: 0.5, z: 1.02, d: 0.9 },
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
  /** Stand-in rigs (QA ?rigs=1) or production parts; null = painted people only. */
  rigs?: { teacher: Look; students: Look[] } | null;
  label: string;
  standInLabel?: string;
  topSafe: number;
}

export function Stage({ plate, height, shot, light, handoff, filmHeight, bubbles = [], boards = [], caption, cue, rigs, label, standInLabel, topSafe }: Props) {
  const layers = useRef<Record<string, HTMLDivElement | null>>({});
  const cam = useRef({ ...SHOTS.wide });
  const warm = useRef<HTMLDivElement>(null);
  const cool = useRef<HTMLDivElement>(null);
  const puppets = useRef<Partial<Record<Who, PuppetLike | null>>>({});
  const boardsRef = useRef<HTMLDivElement>(null);
  const [imgs, setImgs] = useState<{ key: number; p: Plate }[]>([{ key: 0, p: plate }]);
  const imgKey = useRef(0);

  const apply = () => {
    const c = cam.current;
    for (const [name, el] of Object.entries(layers.current)) {
      if (!el) continue;
      const f = DEPTH[name as keyof typeof DEPTH];
      const s = name === 'light' ? 1 : 1 + (c.z - 1) * f;
      const tx = (0.5 - c.x) * (c.z - 1) * 100 * f, ty = (0.5 - c.y) * (c.z - 1) * 100 * f;
      el.style.transform = `translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0) scale(${s.toFixed(4)})`;
    }
  };

  // camera: push / pan, per-layer parallax; reduced motion = a fixed crop that frames the beat
  useEffect(() => {
    const to = SHOTS[shot];
    if (isReduced()) { cam.current = { ...to }; apply(); return; }
    const tw = gsap.to(cam.current, { x: to.x, y: to.y, z: to.z, duration: to.d, ease: ease.io, onUpdate: apply });
    return () => { tw.kill(); };
  }, [shot]); // eslint-disable-line react-hooks/exhaustive-deps

  // plate crossfade between beats
  useEffect(() => {
    if (imgs[imgs.length - 1].p.src === plate.src && imgs[imgs.length - 1].p.x === plate.x) return;
    const key = ++imgKey.current;
    setImgs((l) => [...l.slice(-1), { key, p: plate }]);
    const t = window.setTimeout(() => setImgs((l) => l.filter((x) => x.key === key)), (isReduced() ? 200 : 600) + 50);
    return () => window.clearTimeout(t);
  }, [plate.src, plate.x]); // eslint-disable-line react-hooks/exhaustive-deps

  // consequence light: warm (soft-light, 700 ms) / cool (multiply 18%, 600 ms); static tint when reduced
  useEffect(() => {
    const r = isReduced();
    gsap.to(warm.current, { opacity: light === 'warm' ? 1 : 0, duration: r ? 0.01 : light === 'warm' ? dur.light : 0.5, ease: ease.io });
    gsap.to(cool.current, { opacity: light === 'cool' ? 1 : 0, duration: r ? 0.01 : light === 'cool' ? dur.lightCool : 0.5, ease: ease.io });
  }, [light]);

  // mini-whiteboards write on (700 ms each, staggered 400 ms)
  useEffect(() => {
    if (!boardsRef.current || isReduced()) return;
    const lines = boardsRef.current.querySelectorAll('.qs-mb__line');
    gsap.fromTo(lines, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, stagger: 0.4, ease: 'none', delay: 0.3, clearProps: 'clipPath' });
  }, [boards.map((b) => b.text).join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  // cues → rigs (no rigs: the painted plate carries the acting)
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

  const bubbleTop = Math.max(topSafe + 84, Math.round(height * 0.3));
  return (
    <div className={'qs-stage' + (height ? '' : ' is-full')} role="img" aria-label={label} data-light={light} data-shot={shot} style={height ? { height } : undefined}>
      <div className="qs-layer qs-layer--back" ref={(e) => { layers.current.back = e; }}>
        {imgs.map(({ key, p }, i) => (
          <img key={key} className={'qs-plate' + (i === imgs.length - 1 ? ' is-in' : ' is-out')} src={p.src} alt="" draggable={false}
            style={{ objectPosition: `${p.x}% ${p.y}%` }} />
        ))}
      </div>
      <div className="qs-layer qs-layer--actors" ref={(e) => { layers.current.actors = e; }}>
        {rigs && (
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
      <div className="qs-light qs-light--cool" ref={cool} aria-hidden="true" />
      <div className="qs-scrim" aria-hidden="true" />
      {handoff === 'sheet' && <div className="qs-handoff" aria-hidden="true" />}
      {handoff === 'film' && <div className="qs-film" aria-hidden="true" style={{ height: filmHeight }} />}
      {caption && <div className="qs-capglass glass" key={caption} style={{ top: topSafe + 84 }}>{caption}</div>}
      {!!boards.length && (
        <div className="qs-mbs" ref={boardsRef}>
          {boards.map((b, i) => (
            <div key={b.who} className={'qs-mb-wrap qs-mb-wrap--' + b.side + (b.focus ? ' is-focus' : '')} style={{ top: Math.round(height * (0.32 + i * 0.05)) }} data-who={b.who}>
              <div className="qs-mb" dir="auto" style={{ borderColor: b.rim }}>{b.text.split('\n').map((l, k) => <span key={k} className="qs-mb__line">{l}</span>)}</div>
              <span className="qs-tag glass-l">{b.name}</span>
            </div>
          ))}
        </div>
      )}
      <div className="qs-bubbles" aria-live="polite">
        {bubbles.map((b) => (
          <div key={b.who + b.text} className={'qs-bubble glass-l qs-bubble--' + (b.side ?? 'start')} style={{ top: bubbleTop }} data-who={b.who}>
            <span className="qs-bubble__who">{b.name}</span>{b.text}
          </div>
        ))}
      </div>
      {standInLabel && plate.standIn && <span className="qs-standin">{standInLabel}</span>}
      <div className="qs-grain" aria-hidden="true" />
    </div>
  );
}
