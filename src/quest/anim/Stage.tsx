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
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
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
const DEPTH = { back: 1, actors: 1.15, front: 1.4, light: -0.7, tags: 1 } as const;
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
  /** Live content for the painted board (scene states only). */
  board?: BoardContent | null;
  /** The plate is a painted scene (portrait, top-aligned): a short handoff so faces stay clear. */
  scene?: boolean;
}

const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const sceneDir = (src: string) => (/\/quest\/art\/scenes\/[^/]+\//.exec(src) ?? [])[0];
/** Two plates are states of one painted scene (same folder): the room must not move between them. */
function sameScene(aSrc: string, b: Plate) { const d = sceneDir(aSrc); return !!d && !!b.state && d === sceneDir(b.src); }
/**
 * Where a region of the scene image ([x, y, w, h] fractions) sits on the stage, in px of the back layer:
 * the plate <img> is 104% of the stage at −2%, object-fit cover at object-position x% y%.
 */
function mapBox(b: [number, number, number, number], p: Plate, W: number, H: number) {
  const st = p.state!;
  const ew = W * 1.04, eh = H * 1.04, s = Math.max(ew / st.iw, eh / st.ih), dw = st.iw * s, dh = st.ih * s;
  const ox = -0.02 * W + (ew - dw) * (p.x / 100), oy = -0.02 * H + (eh - dh) * (p.y / 100);
  return { left: ox + b[0] * dw, top: oy + b[1] * dh, width: b[2] * dw, height: b[3] * dh, imgX: ox + 0.02 * W, imgY: oy + 0.02 * H };
}

/** Live content on the painted screen (manifest SCENE_BOARD): typed on, glowing, blended into the paint. */
export interface BoardContent { key: string; lines: string[]; ticks?: number; essential: number; tone: 'white' | 'teal'; ltr?: boolean }
type Rect = { left: number; top: number; width: number; height: number };
/** Largest font (18 → 11 px) at which the lines (wrapping) and the tick row fit the rect; else the essentials only, at 11 px. */
function fitBoard(c: BoardContent, r: Rect): { fs: number; lines: string[]; ticks: number } {
  const em = 0.6; // Inter / Plex 600 average advance per character (em), a little generous
  /** Rows a line takes when wrapped by words at font size f (a word wider than the box breaks it: no fit). */
  const rowsOf = (l: string, f: number) => {
    const words = l.split(' ');
    let rows = 1, w = 0;
    for (const word of words) {
      const ww = word.length * em * f, sp = w ? em * f : 0;
      if (ww > r.width) return Infinity;
      if (w + sp + ww > r.width) { rows++; w = ww; } else w += sp + ww;
    }
    return rows;
  };
  const tryFit = (lines: string[], ticks: number) => {
    for (let f = 18; f >= 11; f -= 0.5) {
      const rows = lines.reduce((n, l) => n + rowsOf(l, f), 0) + (ticks ? 1.1 : 0);
      if (rows * 1.25 * f <= r.height) return f;
    }
    return 0;
  };
  const f1 = tryFit(c.lines, c.ticks ?? 0);
  if (f1) return { fs: f1, lines: c.lines, ticks: c.ticks ?? 0 };
  const ess = c.lines.slice(Math.max(0, c.lines.length - c.essential));
  const f2 = tryFit(ess, 0);
  return { fs: f2 || 11, lines: ess, ticks: 0 };
}
function BoardText({ c, r }: { c: BoardContent; r: Rect }) {
  const fit = fitBoard(c, r);
  const total = fit.lines.join('').length;
  const [n, setN] = useState(() => (isReduced() ? total : 0));
  useEffect(() => {
    if (isReduced()) { setN(total); return; }
    const o = { v: 0 };
    setN(0);
    const tw = gsap.to(o, { v: total, duration: Math.max(0.5, total / 28), delay: 0.35, ease: 'none', onUpdate: () => setN(Math.round(o.v)) });
    return () => { tw.kill(); };
  }, [c.key, total]); // eslint-disable-line react-hooks/exhaustive-deps
  let left = n;
  return (
    <div className={'qs-bd is-' + c.tone} data-board={c.key} dir={c.ltr ? 'ltr' : undefined} style={{ left: r.left, top: r.top, width: r.width, height: r.height, fontSize: fit.fs }} aria-label={fit.lines.join(' · ')}>
      {fit.lines.map((l, i) => { const shown = l.slice(0, Math.max(0, left)).replace(/-/g, '\u2011'); left -= l.length; return <span key={i} className="qs-bd__line" aria-hidden="true">{shown}<span className="qs-bd__rest">{l.slice(shown.length)}</span></span>; })}
      {!!fit.ticks && <span className="qs-bd__ticks" aria-hidden="true" style={{ opacity: n >= total ? 1 : 0 }}>{Array.from({ length: fit.ticks }, (_, i) => <i key={i}>✓</i>)}</span>}
    </div>
  );
}

/** A glass speech bubble: pops in (scale .9 → 1, spring 360 ms) and types its line at 38 cps. */
function SpeechBubble({ b, top, anchor, maxW }: { b: Bubble; top: number; anchor?: { left: number; top: number; below: boolean; pinned?: boolean; stem?: number; stemX?: number }; maxW?: number }) {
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
  const body = (
    <div ref={el} className={'qs-bubble glass-l' + (anchor ? ' is-anchored' + (anchor.below ? ' is-below' : '') : ' qs-bubble--' + (b.side ?? 'start'))} style={anchor ? { maxWidth: maxW, ['--tail-x' as string]: Math.round((anchor.stemX ?? 33) - 7) + 'px' } : { top }} data-who={b.who} aria-label={b.name + ': ' + b.text}>
      <span className="qs-bubble__who" aria-hidden="true">{b.name}</span>
      <span aria-hidden="true">{b.text.slice(0, n)}</span><span className="qs-bubble__rest" aria-hidden="true">{b.text.slice(n)}</span>
    </div>
  );
  // anchored to the changed region's top (or under it when there's no room above): a wrapper positions it
  return anchor ? <div className={'qs-bubble-anchor' + (anchor.below ? ' is-below' : '') + (anchor.pinned ? ' is-pinned' : '')} style={{ left: anchor.left, top: anchor.top }}>{body}{!!anchor.stem && <span className="qs-bubble__stem" aria-hidden="true" style={{ left: anchor.stemX, height: anchor.stem }} />}</div> : body;
}

export function Stage({ plate, height, shot, light, handoff, filmHeight, bubbles = [], boards = [], caption, cue, rigs, label, standInLabel, topSafe, dir, board, scene }: Props) {
  const layers = useRef<Record<string, HTMLDivElement | null>>({});
  const cam = useRef<Cam>({ z: 1, px: 0, py: 0 });
  const drift = useRef({ z: 0, x: 0 });
  const warm = useRef<HTMLDivElement>(null);
  const cool = useRef<HTMLDivElement>(null);
  const bloom = useRef<HTMLDivElement>(null);
  const puppets = useRef<Partial<Record<Who, PuppetLike | null>>>({});
  const boardsRef = useRef<HTMLDivElement>(null);
  const lastSrc = useRef(plate.src);
  // anim: how the plate entered (a full fade, a masked region, or settled: no animation to replay on re-render)
  const [imgs, setImgs] = useState<{ key: number; p: Plate; masks: string[] | null; anim: 'fade' | 'mask' | 'none' }[]>([{ key: 0, p: plate, masks: null, anim: 'none' }]);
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

  // stage size, for mapping a scene state's changed region onto the screen
  // (from props, not measured: the stage height animates between beats, so a measurement would be stale)
  const [vw, setVw] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useLayoutEffect(() => {
    const m = () => setVw({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', m);
    return () => window.removeEventListener('resize', m);
  }, []);
  const dims = { W: vw.w, H: height || vw.h };
  const focusBox = plate.state?.who && plate.state.focus ? mapBox(plate.state.focus, plate, dims.W, dims.H) : null;

  // camera: a new plate starts the beat at 1.00 (a consequence pull starts pushed in), then moves to the shot.
  // A scene-state change keeps the room where it is and pushes toward the region that changed.
  useEffect(() => {
    const to = { ...SHOTS[shot] };
    if (focusBox) {
      to.z = Math.max(to.z, 1.08);
      to.px = clamp(-((focusBox.left + focusBox.width / 2) / dims.W - 0.5) * 60, 4) * sign;
      to.py = clamp(-((focusBox.top + focusBox.height / 2) / dims.H - 0.5) * 40, 3);
      to.d = Math.max(to.d, 1.4);
    }
    if (isReduced()) { cam.current = { z: SHOTS[shot].z, px: SHOTS[shot].px, py: SHOTS[shot].py }; drift.current = { z: 0, x: 0 }; apply(); return; }
    if (lastSrc.current !== plate.src) {
      const same = sameScene(lastSrc.current, plate);
      lastSrc.current = plate.src;
      if (!same) cam.current = shot === 'pull' ? { z: 1.08, px: 0, py: 0 } : shot === 'enter' ? { ...SHOTS.enter } : { z: 1, px: 0, py: 0 };
    }
    const tw = gsap.to(cam.current, { z: to.z, px: to.px, py: to.py, duration: to.d, ease: ease.io, onUpdate: apply });
    return () => { tw.kill(); };
  }, [shot, plate.src, focusBox ? Math.round(focusBox.left) : -1, dims.W]); // eslint-disable-line react-hooks/exhaustive-deps

  // idle drift: 1.00 ↔ 1.03 over 14 s and a ±0.8% sway, always on (off under reduced motion)
  useEffect(() => {
    if (isReduced()) return;
    const a = gsap.to(drift.current, { z: 0.03, duration: 7, ease: ease.breath, yoyo: true, repeat: -1, onUpdate: apply });
    const b = gsap.fromTo(drift.current, { x: -0.8 }, { x: 0.8, duration: 9, ease: ease.breath, yoyo: true, repeat: -1 });
    return () => { a.kill(); b.kill(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // plate change: between two states of one scene, crossfade ONLY the changed region (mask A ∪ mask B,
  // 400 ms, 150 ms reduced) with a 1.5% settle on it; otherwise a full 600 ms crossfade (200 ms reduced)
  useEffect(() => {
    const last = imgs[imgs.length - 1].p;
    if (last.src === plate.src && last.x === plate.x) return;
    const key = ++imgKey.current;
    const masks = sameScene(last.src, plate) ? [last.state?.mask, plate.state?.mask].filter((x): x is string => !!x) : [];
    const masked = masks.length ? masks : null;
    const ms = masked ? (isReduced() ? 150 : 400) : isReduced() ? 200 : 600;
    setImgs((l) => [...l.slice(-1), { key, p: plate, masks: masked, anim: masked ? 'mask' : 'fade' }]);
    // once the region has crossed, the new state takes over the whole frame (outside the mask the two are the same picture)
    const t = window.setTimeout(() => setImgs((l) => l.filter((x) => x.key === key).map((x) => ({ ...x, masks: null, anim: x.anim === 'mask' ? 'none' : x.anim }))), ms + 50);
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
  // a bubble from the person the scene state is about is anchored to their region
  const anchored = (b: Bubble) => !!focusBox && !!plate.state?.who && b.who === plate.state.who;
  return (
    <div className={'qs-stage' + (height ? '' : ' is-full') + (scene && plate.state ? ' is-scene' : '')} role="img" aria-label={label} data-light={light} data-shot={shot} style={height ? { height } : undefined}>
      <div className="qs-layer qs-layer--back" ref={(e) => { layers.current.back = e; }}>
        {imgs.map(({ key, p, masks, anim }, i) => {
          const pos = `${p.x}% ${p.y}%`;
          const box = masks && p.state?.focus ? mapBox(p.state.focus, p, dims.W, dims.H) : null;
          const maskStyle: CSSProperties = masks ? {
            WebkitMaskImage: masks.map((u) => `url(${u})`).join(', '), maskImage: masks.map((u) => `url(${u})`).join(', '),
            WebkitMaskSize: masks.map(() => 'cover').join(', '), maskSize: masks.map(() => 'cover').join(', '),
            WebkitMaskPosition: masks.map(() => pos).join(', '), maskPosition: masks.map(() => pos).join(', '),
            WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
            transformOrigin: box ? `${Math.round(box.left - box.imgX + 0.02 * dims.W + box.width / 2)}px ${Math.round(box.top - box.imgY + 0.02 * dims.H + box.height / 2)}px` : undefined,
          } : {};
          return (
            <img key={key} className={'qs-plate' + (i === imgs.length - 1 ? (anim === 'mask' && masks ? ' is-masked' : anim === 'fade' ? ' is-in' : '') : ' is-out')} src={p.src} alt="" draggable={false}
              data-state={p.state?.id ?? ''} style={{ objectPosition: pos, ...maskStyle }} />
          );
        })}
        {/* a soft glow on the character the beat is about */}
        {focusBox && <div className="qs-glow" key={plate.state!.id} aria-hidden="true" style={{ left: focusBox.left - focusBox.width * 0.2, top: focusBox.top - focusBox.height * 0.2, width: focusBox.width * 1.4, height: focusBox.height * 1.4 }} />}
        {board && plate.state?.board && <BoardText key={board.key} c={board} r={mapBox(plate.state.board.safe, plate, dims.W, dims.H)} />}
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
        {bubbles.filter((b) => !anchored(b)).map((b) => {
          const side = boards.length && boardSides.size === 1 && boardSides.has(b.side ?? 'start') ? (b.side === 'end' ? 'start' : 'end') : b.side;
          return <SpeechBubble key={b.who + b.text} b={{ ...b, side }} top={bubbleTop} />;
        })}
      </div>
      {/* the speaker's bubble rides with the camera, anchored to the top of the region that changed */}
      <div className="qs-layer qs-layer--tags" ref={(e) => { layers.current.tags = e; }} aria-live="polite">
        {focusBox && bubbles.filter(anchored).map((b) => {
          // horizontally: over the region, but never over a C3 mini-board (those sit at the start or end edge)
          let a = 8, z = dims.W - 8;
          const boardW = 0.07 * dims.W + 140;
          const startIsLeft = dir === 'ltr';
          for (const s of boardSides) { if ((s === 'start') === startIsLeft) a = Math.max(a, boardW); else z = Math.min(z, dims.W - boardW); }
          const maxW = Math.max(140, Math.min(230, z - a));
          const left = Math.max(a, Math.min(z - maxW, focusBox.left + focusBox.width / 2 - 40));
          // vertically: above the region's top; when that would run under the HUD, pinned just below it
          const hud = topSafe + 76, est = 74;
          let above = focusBox.top - 10 - est >= hud;
          let top = above ? focusBox.top - 10 : hud;
          let stem = 0;
          // never over the painted board's live content: rise above the board and reach down with a stem
          const bd = plate.state?.board && board ? mapBox(plate.state.board.screen, plate, dims.W, dims.H) : null;
          if (bd && top - est < bd.top + bd.height && top > bd.top - 4 && left < bd.left + bd.width && left + maxW > bd.left && bd.top - 6 - est >= hud) { stem = Math.max(0, focusBox.top - (bd.top - 6)); top = bd.top - 6; above = true; }
          return <SpeechBubble key={b.who + b.text} b={b} top={0} maxW={maxW} anchor={{ left, top, below: false, pinned: !above, stem, stemX: Math.max(14, Math.min(maxW - 14, focusBox.left + focusBox.width / 2 - left)) }} />;
        })}
      </div>
      {standInLabel && plate.standIn && <span className="qs-standin">{standInLabel}</span>}
      <div className="qs-grain" aria-hidden="true" />
    </div>
  );
}
