/**
 * Opening and ending cinematics (docs/design/storyboards/opening, endings).
 * Phone held upright: a 2:1 scene area at the top, a subtitle tray below.
 * Skip on every frame; subtitles always on; sound optional (nothing depends
 * on audio); reduced motion turns each beat into a still with a fade; no
 * words in the art. Timings come from the content (`seconds`), falling back
 * to the storyboard's. `?filmspeed=N` (QA) plays N× faster.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { S, fmt } from '../strings';
import { PaintedScene, cameraOn, plate, toPx, type Camera } from './PaintedScene';
import type { OpeningShot, Universe, UniverseEnding } from '../types';
import type { Text } from '../../i18n/types';

const OPEN_SECONDS: Record<string, number> = { 'OPEN-01': 8, 'OPEN-02': 9, 'OPEN-03': 10, 'OPEN-04': 8, 'OPEN-05': 5 };
const END_SECONDS: Record<string, number> = { 'END-B': 7, 'END-D': 8, 'END-C': 7, 'END-A': 6 };

const filmSpeed = (): number => {
  try { const v = Number(new URLSearchParams(window.location.search).get('filmspeed')); return v > 0 ? v : 1; } catch { return 1; }
};

interface Beat { id: string; seconds: number; shots: OpeningShot[] }

/** Group the opening's entries into beats (entries sharing an id are one beat). */
export function openingBeats(u: Universe): Beat[] {
  const out: Beat[] = [];
  for (const sh of u.opening) {
    const last = out[out.length - 1];
    if (last && last.id === sh.id) last.shots.push(sh);
    else out.push({ id: sh.id, seconds: 0, shots: [sh] });
  }
  // a beat runs for the sum of its entries' seconds (OPEN-03: 4 + 3 + 3), else the storyboard's
  for (const b of out) {
    const sum = b.shots.reduce((n, x) => n + (x.seconds ?? 0), 0);
    b.seconds = sum > 0 ? sum : OPEN_SECONDS[b.id] ?? 6;
  }
  return out;
}

/** Steps through sub-steps of the given lengths (ms): OPEN-02 highlights, OPEN-03 lines. */
function useSteps(lengths: number[], key: string): number {
  const [i, setI] = useState(0);
  const sig = lengths.join(',');
  useEffect(() => {
    setI(0);
    const ids: number[] = [];
    let at = 0;
    for (let k = 1; k < lengths.length; k++) { at += lengths[k - 1]; ids.push(window.setTimeout(() => setI(k), at)); }
    return () => ids.forEach((x) => window.clearTimeout(x));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, key]);
  return i;
}

interface FrameProps {
  kind: 'opening' | 'ending' | 'morning';
  /** Into an ending: an amber (or, for END-B, a cooler) light wipe. */
  wipe?: 'amber' | 'cool';
  segments: { id: string; seconds: number }[];
  index: number;
  still: boolean;
  speed: number;
  stage: ReactNode;
  tray: ReactNode;
  onSkip: () => void;
  onNext?: () => void;
  data?: Record<string, string>;
}

function FilmFrame({ kind, wipe, segments, index, still, speed, stage, tray, onSkip, onNext, data }: FrameProps) {
  const { tx } = useLocale();
  const total = segments.reduce((n, s) => n + s.seconds, 0);
  return (
    <main className={'ts-cine ts-cine--' + kind + (still ? ' is-still' : '')} data-beat={segments[index]?.id} data-seconds={segments[index]?.seconds} {...data}>
      <div className="ts-cine__top">
      <ol className="ts-cine__timeline" aria-label={fmt(tx(S.filmTimeline), { i: index + 1, n: segments.length })} data-total={total}>
        {segments.map((s, i) => (
          <li key={s.id + i} className={i < index ? 'is-done' : i === index ? 'is-now' : ''} style={{ WebkitBoxFlex: s.seconds, WebkitFlex: `${s.seconds} 1 0`, flex: `${s.seconds} 1 0` } as React.CSSProperties}>
            <i className="ts-cine__fill" key={i === index ? 'now' + index : 'x'} style={i === index && !still ? { animationDuration: s.seconds / speed + 's', WebkitAnimationDuration: s.seconds / speed + 's' } as React.CSSProperties : undefined} />
            {kind === 'opening' && <span className="ts-cine__seg">{s.id.replace(/^OPEN-/, '')}</span>}
          </li>
        ))}
      </ol>
        {/* Skip lives in the top bar, on its own backdrop: never over the art */}
        <button type="button" className="ts-cine__skip" onClick={onSkip}>{tx(S.skipFilm)}</button>
      </div>
      {/* tap the scene to move on (the tray's › does the same) */}
      <div className="ts-cine__stage" onClick={onNext ?? undefined}>
        <div className="ts-cine__shot" key={segments[index]?.id + ':' + index}>{stage}</div>
        {wipe && <i className={'ps-wipe ps-wipe--' + wipe} aria-hidden="true" />}
      </div>
      <div className="ts-cine__tray" aria-live="polite">
        {tray}
        {onNext && <button type="button" className="ts-cine__next" onClick={onNext} aria-label={tx(S.next)}><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 2.5 11 8l-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
      </div>
    </main>
  );
}

const Line = ({ who, text, note, now = true }: { who: string; text: string; note?: string; now?: boolean }) => (
  <p className={'ts-cine__line' + (now ? ' is-now' : '')}><b className="ts-cine__who">{who}</b>{note && <i className="ts-cine__note"> ({note})</i>} {text}</p>
);

/* ---------------- painted film stage (premium: full bleed, the plate is the hero) ---------------- */

interface FilmTagSpec { id: string; name?: string; dots?: boolean }
function FilmPlate({ camera, kb, seconds, breathe = [], tags = [], think = false, plan = false, label }: {
  camera?: Camera; kb?: 'push5' | 'push135' | 'pull' | 'drift2'; seconds?: number; breathe?: string[]; tags?: FilmTagSpec[]; think?: boolean; plan?: boolean; label: string;
}) {
  return (
    <PaintedScene camera={camera} breathe={breathe} drift={false} kb={kb} kbSeconds={seconds} label={label} className="ps--film">
      {(l, p) => (
        <>
          {tags.map((t) => {
            const sp = p.spots[t.id];
            if (!sp?.head) return null;
            const h = toPx(p, l, sp.head);
            return (
              <span key={t.id} className="ps-tag ps-tag--film" data-film-tag={t.id} style={{ left: Math.min(l.bw - 56, Math.max(56, h.x)), top: h.y - 10 }}>
                <span className="ps-tag__pill glass">{t.dots ? <span className="ps-dots" aria-hidden="true"><b /><b /><b /></span> : <><b className="ps-tag__dot" />{t.name}</>}</span>
                <i className="ps-tag__stem" />
              </span>
            );
          })}
          {think && p.spots.teacher?.head && (() => {
            const h = toPx(p, l, p.spots.teacher.head!);
            return <span className="ps-motes" aria-hidden="true" style={{ left: h.x + 28, top: h.y - 34 }}><b /><b /><b /></span>;
          })()}
          {plan && p.spots.board?.at && (() => {
            const b = toPx(p, l, p.spots.board.at!);
            return <span className="ps-plan" data-plan="1" aria-hidden="true" style={{ left: b.x, top: b.y }}><i /><i /><i /></span>;
          })()}
        </>
      )}
    </PaintedScene>
  );
}
const P = () => plate();

/* ---------------- opening ---------------- */

export function OpeningFilm({ universe: U, still, onDone }: { universe: Universe; still: boolean; onDone: (skipped: boolean) => void }) {
  const { tx } = useLocale();
  const beats = useMemo(() => openingBeats(U), [U]);
  const speed = useRef(filmSpeed()).current;
  const [i, setI] = useState(0);
  const beat = beats[i];
  const ms = (beat?.seconds ?? 5) * 1000 / speed;
  const next = () => { if (i < beats.length - 1) setI(i + 1); else onDone(false); };
  const nextRef = useRef(next);
  nextRef.current = next;
  useEffect(() => {
    const id = window.setTimeout(() => nextRef.current(), ms);
    return () => window.clearTimeout(id);
  }, [i, ms]);
  const order = U.students.map((s) => s.id);
  const lines = beat?.shots.filter((x) => x.line) ?? [];
  const lengths = beat?.id === 'OPEN-02'
    ? order.map(() => ms / order.length)
    : lines.length > 1 ? lines.map((l) => (l.seconds ? l.seconds * 1000 / speed : ms / lines.length)) : [ms];
  const sub = useSteps(lengths, beat?.id ?? '');
  if (!beat) return null;
  const name = (id?: string) => (id ? tx(U.students.find((s) => s.id === id)?.name ?? ({ en: id, ar: id } as Text)) : '');
  // production notes (English) stay out of the player's language: the scene is labelled with the game's name
  const label = (_sh: OpeningShot) => tx(S.universeName);
  const first = beat.shots[0];

  let stage: ReactNode;
  let tray: ReactNode;
  switch (beat.id) {
    case 'OPEN-01':
      stage = <FilmPlate kb="push5" seconds={beat.seconds / speed} label={label(first)} />;
      break;
    case 'OPEN-02':
      stage = <FilmPlate breathe={[order[sub]]} tags={[{ id: order[sub], name: name(order[sub]) }]} label={label(first)} />;
      break;
    case 'OPEN-03':
      stage = <FilmPlate tags={lines[sub]?.who ? [{ id: lines[sub].who!, dots: true }] : []} breathe={lines[sub]?.who ? [lines[sub].who!] : []} label={label(first)} />;
      tray = lines.slice(0, sub + 1).map((l, k) => <Line key={k} who={name(l.who)} text={tx(l.line!)} now={k === sub} />);
      break;
    case 'OPEN-04':
      stage = <FilmPlate think camera={cameraOn(P(), 'teacher', 'focus') && { ...cameraOn(P(), 'teacher', 'focus')!, zoom: 1.35 }} label={label(first)} />;
      tray = first.narration && (first.speaker
        ? <Line who={tx(first.speaker)} text={tx(first.narration)} />
        : <Line who={tx(S.teacherName)} note={tx(S.thinking)} text={tx(first.narration)} />);
      break;
    case 'OPEN-05':
      stage = <FilmPlate breathe={order} tags={order.map((id) => ({ id, name: name(id) }))} label={label(first)} />;
      tray = first.narration && <Line who={tx(S.prompt)} text={tx(first.narration)} />;
      break;
    default:
      stage = <FilmPlate label={label(first)} />;
  }
  if (!tray) {
    tray = beat.shots.map((sh, k) => (sh.line
      ? <Line key={k} who={sh.speaker ? tx(sh.speaker) : name(sh.who)} text={tx(sh.line)} />
      : sh.narration ? <Line key={k} who={tx(S.narrator)} text={tx(sh.narration)} /> : null));
  }
  return (
    <FilmFrame kind="opening" segments={beats} index={i} still={still} speed={speed} stage={stage} tray={tray}
      onSkip={() => onDone(true)} onNext={next} />
  );
}

/* ---------------- next morning (sessions after the first) ---------------- */

/** One short beat: yesterday's plan pinned on the board, the student who still needs help highlighted. */
export function NextMorningFilm({ line, highlight, highlightName, still, onDone }: { line: Text; highlight?: string; highlightName?: Text; still: boolean; onDone: () => void }) {
  const { tx } = useLocale();
  const speed = useRef(filmSpeed()).current;
  const seconds = 6;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const id = window.setTimeout(() => doneRef.current(), seconds * 1000 / speed);
    return () => window.clearTimeout(id);
  }, [speed]);
  return (
    <FilmFrame kind="morning" segments={[{ id: 'MORNING', seconds }]} index={0} still={still} speed={speed}
      stage={<FilmPlate plan breathe={highlight ? [highlight] : []} tags={highlight ? [{ id: highlight, name: highlightName ? tx(highlightName) : highlight }] : []} label={tx(S.universeName)} />}
      tray={<><span className="t-eyebrow ts-cine__eyebrow">{tx(S.nextMorning)}</span><Line who={tx(S.narrator)} text={tx(line)} /></>}
      onSkip={onDone} onNext={onDone} data={{ 'data-highlight': highlight ?? '' }} />
  );
}

/* ---------------- endings ---------------- */

export function EndingFilm({ ending, order, eligible, still, onDone }: { ending: UniverseEnding; order: string[]; eligible: string[]; still: boolean; onDone: () => void }) {
  const { tx } = useLocale();
  const speed = useRef(filmSpeed()).current;
  const seconds = ending.seconds ?? END_SECONDS[ending.id] ?? 7;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const id = window.setTimeout(() => doneRef.current(), seconds * 1000 / speed);
    return () => window.clearTimeout(id);
  }, [seconds, speed]);
  const label = tx(ending.title);
  const s = seconds / speed;
  // END-B close on Ms. Mariam (a quieter, cooler resolve); END-D wide, the room at work; END-C drift to the pair; END-A pull back
  const stage = ending.id === 'END-B' ? <FilmPlate camera={cameraOn(P(), 'teacher', 'focus')} plan label={label} />
    : ending.id === 'END-D' ? <FilmPlate kb="push5" seconds={s} breathe={['ahmed', 'sara', 'omar']} label={label} />
      : ending.id === 'END-C' ? <FilmPlate kb="drift2" seconds={s} camera={{ zoom: 1.3, focal: { x: 32, y: 58 } }} breathe={['ahmed', 'sara']} label={label} />
        : <FilmPlate kb="pull" seconds={s} label={label} />;
  return (
    <FilmFrame kind={'ending' as const} wipe={ending.id === 'END-B' ? 'cool' : 'amber'} segments={[{ id: ending.id, seconds }]} index={0} still={still} speed={speed} stage={stage}
      tray={<><span className="t-eyebrow ts-cine__eyebrow">{tx(S.endingFilm)} · {tx(ending.title)}</span><Line who={tx(S.narrator)} text={tx(ending.narration)} /></>}
      onSkip={onDone} onNext={onDone} data={{ 'data-ending': ending.id, 'data-order': order.join(','), 'data-eligible': eligible.join(',') }} />
  );
}
