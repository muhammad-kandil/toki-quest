/**
 * Scene / camera layer. A classroom built from depth layers (wall → board →
 * students → teacher → foreground), a camera that pushes and pans with
 * parallax (each layer moves by its depth), consequence lighting (warm /
 * dim), speech bubbles and evidence cards anchored to characters, and cues
 * that drive the puppet rigs. Painted plates from the art manifest replace
 * the stand-in layers when they exist. Reduced motion: cuts instead of moves.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { Puppet, type Action, type Rig } from './Puppet';
import { ease, isReduced, T } from './motion';
import type { Classroom, Look } from '../art/manifest';

export type Shot = 'wide' | 'board' | 'students' | 'teacher' | 'group' | 'close' | 'hero';
export type Light = 'neutral' | 'warm' | 'dim';
export type Who = 'teacher' | 's0' | 's1' | 's2' | 's3' | 's4';
export interface Cue { key: string; steps: { who: Who | 'students'; action: Action; delay?: number }[] }
export interface Bubble { who: Who; text: string; tone?: 'doubt' | 'idea' | 'plain' }
export interface Evidence { who: Who; text: string; mark?: 'ok' | 'x' | '?' }

/** focal x/y (0..1 of the frame) and zoom per shot. */
const SHOTS: Record<Shot, { x: number; y: number; z: number }> = {
  wide: { x: 0.5, y: 0.55, z: 1 },
  board: { x: 0.45, y: 0.32, z: 1.45 },
  students: { x: 0.5, y: 0.78, z: 1.35 },
  teacher: { x: 0.78, y: 0.5, z: 1.55 },
  group: { x: 0.5, y: 0.7, z: 1.15 },
  close: { x: 0.35, y: 0.74, z: 1.8 },
  hero: { x: 0.74, y: 0.48, z: 1.3 },
};

const W = 400, H = 300;
/** Where each character stands (frame units, feet). */
export const SPOT: Record<Who, { x: number; y: number }> = {
  teacher: { x: 322, y: 236 }, s0: { x: 52, y: 270 }, s1: { x: 126, y: 276 }, s2: { x: 200, y: 270 }, s3: { x: 274, y: 276 }, s4: { x: 348, y: 270 },
};
const STUDENTS: Who[] = ['s0', 's1', 's2', 's3', 's4'];

interface Props {
  room: Classroom;
  teacher: Look;
  shot: Shot;
  light: Light;
  cue?: Cue;
  bubbles?: Bubble[];
  evidence?: Evidence[];
  /** Board content (HTML; plain text or a small diagram). */
  board?: ReactNode;
  decor?: string;
  label: string;
  /** The teacher walks in on mount. */
  enter?: boolean;
}

export function Stage({ room, teacher, shot, light, cue, bubbles = [], evidence = [], board, decor, label, enter }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement[]>([]);
  const cam = useRef({ ...SHOTS.wide });
  const rigs = useRef<Partial<Record<Who, Rig | null>>>({});
  const warm = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);

  const apply = () => {
    const c = cam.current;
    for (const el of layers.current) {
      if (!el) continue;
      const d = Number(el.dataset.depth);
      const z = 1 + (c.z - 1) * d;
      el.style.transformOrigin = `${c.x * 100}% ${c.y * 100}%`;
      el.style.transform = `translate(${(0.5 - c.x) * 100 * (z - 1) / z * 0.6}%, ${(0.5 - c.y) * 100 * (z - 1) / z * 0.6}%) scale(${z})`;
    }
  };

  // camera
  useEffect(() => {
    const to = SHOTS[shot];
    if (isReduced()) { cam.current = { ...to }; apply(); return; }
    const tw = gsap.to(cam.current, { ...to, duration: T.camera, ease: ease.camera, onUpdate: apply });
    return () => { tw.kill(); };
  }, [shot]); // eslint-disable-line react-hooks/exhaustive-deps

  // lighting
  useEffect(() => {
    const d = isReduced() ? 0 : T.consequence;
    gsap.to(warm.current, { opacity: light === 'warm' ? 1 : 0, duration: d });
    gsap.to(dim.current, { opacity: light === 'dim' ? 1 : 0, duration: d });
  }, [light]);

  // the teacher walks in
  useEffect(() => { if (enter) rigs.current.teacher?.play('walkIn'); }, [enter]);

  // cues
  useEffect(() => {
    if (!cue) return;
    const timers: number[] = [];
    for (const st of cue.steps) {
      const who = st.who === 'students' ? STUDENTS : [st.who];
      who.forEach((w, i) => {
        const run = () => rigs.current[w]?.play(st.action);
        const delay = isReduced() ? 0 : ((st.delay ?? 0) + (st.who === 'students' ? i * 0.12 : 0)) * 1000;
        if (delay) timers.push(window.setTimeout(run, delay)); else run();
      });
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [cue?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const layer = (depth: number, cls: string, children: ReactNode) => (
    <div className={'qs-layer ' + cls} data-depth={depth} ref={(el) => { if (el && !layers.current.includes(el)) layers.current.push(el); }}>{children}</div>
  );
  const pct = (w: Who) => ({ left: `${(SPOT[w].x / W) * 100}%`, top: `${(SPOT[w].y / H) * 100}%` });

  return (
    <div className="qs-stage" ref={frame} role="img" aria-label={label} data-shot={shot} data-light={light}>
      {layer(0.25, 'qs-l-back', room.layers?.back
        ? <img className="qs-plate" src={room.layers.back} alt="" />
        : (
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            <defs>
              <linearGradient id="qs-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf8" /><stop offset="1" stopColor={room.wall} /></linearGradient>
              <linearGradient id="qs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe0f5" /><stop offset="1" stopColor="#f3e6cf" /></linearGradient>
              <radialGradient id="qs-sun" cx="0.15" cy="0.2" r="0.7"><stop offset="0" stopColor="#fff3d6" stopOpacity="0.9" /><stop offset="1" stopColor="#fff3d6" stopOpacity="0" /></radialGradient>
            </defs>
            <rect width={W} height={H} fill="url(#qs-wall)" />
            <rect y="215" width={W} height="85" fill={room.floor} />
            <rect y="212" width={W} height="5" fill="#cbb89c" />
            {[14, 350].map((x) => (
              <g key={x}><rect x={x} y="40" width="40" height="100" rx="3" fill="url(#qs-sky)" stroke="#e6dccb" strokeWidth="3" />
                <path d={`M${x + 4} 120 l8 -14 l6 8 l9 -22 l9 28`} fill="none" stroke="#c9b28c" strokeWidth="2" opacity="0.6" /><line x1={x + 20} y1="40" x2={x + 20} y2="140" stroke="#e6dccb" strokeWidth="2" /></g>
            ))}
            <circle cx="300" cy="26" r="9" fill="#fff" stroke="#9a8fb5" strokeWidth="2" /><path d="M300 20 L300 26 L304 28" stroke="#4b2e83" strokeWidth="1.5" fill="none" />
            <rect x="70" y="160" width="26" height="34" fill="#f2eefa" stroke="#d9d1ea" /><rect x="304" y="150" width="30" height="40" fill="#e9f1fc" stroke="#cfdcf0" />
            <rect width={W} height={H} fill="url(#qs-sun)" />
          </svg>
        ))}
      {layer(0.45, 'qs-l-board', (
        <div className="qs-board" style={{ borderColor: room.accent }}>
          <div className="qs-board__screen">{board}</div>
        </div>
      ))}
      {layer(0.75, 'qs-l-class', (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
            {STUDENTS.map((w, i) => (
              <g key={w} transform={`translate(${SPOT[w].x} ${SPOT[w].y})`}>
                <Puppet id={w} look={room.students[i]} seated scale={0.62} flip={i > 2} ref={(r) => { rigs.current[w] = r; }} />
              </g>
            ))}
            {STUDENTS.map((w) => (
              <g key={'d' + w} transform={`translate(${SPOT[w].x} ${SPOT[w].y - 48})`}>
                <rect x="-34" y="0" width="68" height="9" rx="2" fill="#d2a874" /><rect x="-31" y="9" width="62" height="44" fill="#b8895a" />
                <rect x="-31" y="9" width="62" height="5" fill="#9c7247" opacity="0.6" />
                <rect x="-11" y="-6" width="20" height="7" rx="1.5" fill="#2d2440" transform="rotate(-6)" /><rect x="-9" y="-5" width="16" height="4" fill="#6a8fd4" opacity="0.7" transform="rotate(-6)" />
              </g>
            ))}
          </svg>
          {evidence.map((e) => (
            <div key={'e' + e.who} className={'qs-mini qs-mini--' + (e.mark ?? 'none')} style={{ left: pct(e.who).left, top: `calc(${pct(e.who).top} - 30%)` }}>
              <span>{e.text}</span>{e.mark && <b aria-hidden="true">{e.mark === 'ok' ? '✓' : e.mark === 'x' ? '✕' : '?'}</b>}
            </div>
          ))}
        </>
      ))}
      {layer(0.85, 'qs-l-teacher', (
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g transform={`translate(${SPOT.teacher.x} ${SPOT.teacher.y})`}><Puppet id="teacher" look={teacher} scale={0.82} flip ref={(r) => { rigs.current.teacher = r; }} /></g>
        </svg>
      ))}
      {layer(1.1, 'qs-l-front', room.layers?.front ? <img className="qs-plate" src={room.layers.front} alt="" /> : (
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          {decor === 'decor-plant' && <g transform="translate(16 300)"><path d="M0 0 C-6 -30 10 -46 4 -70 M4 0 C14 -20 30 -30 30 -52 M2 0 C-14 -16 -26 -20 -30 -40" stroke="#2f7d4f" strokeWidth="6" fill="none" strokeLinecap="round" /><rect x="-12" y="-14" width="30" height="16" rx="3" fill="#b0702a" /></g>}
          {decor === 'decor-library' && <g transform="translate(372 300)"><rect x="-26" y="-60" width="40" height="60" fill="#8b5a33" />{[0, 1, 2].map((k) => <rect key={k} x={-22 + k * 11} y="-54" width="8" height="22" fill={['#4b2e83', '#008c8a', '#f5a623'][k]} />)}</g>}
          {decor === 'decor-poster' && <g transform="translate(160 6)"><rect width="80" height="26" rx="3" fill="#ffffff" stroke="#4b2e83" /><path d="M8 9h40M8 17h56" stroke="#4b2e83" strokeWidth="2" /></g>}
        </svg>
      ))}
      <div className="qs-light qs-light--warm" ref={warm} aria-hidden="true" />
      <div className="qs-light qs-light--dim" ref={dim} aria-hidden="true" />
      <div className="qs-vignette" aria-hidden="true" />
      <div className="qs-bubbles" aria-live="polite">
        {bubbles.map((b) => (
          <div key={b.who + b.text} className={'qs-bubble qs-bubble--' + (b.tone ?? 'plain') + (SPOT[b.who].x > W / 2 ? ' is-right' : '')} style={{ left: pct(b.who).left, top: b.who === 'teacher' ? '18%' : '40%' }} data-who={b.who}>{b.text}</div>
        ))}
      </div>
    </div>
  );
}
