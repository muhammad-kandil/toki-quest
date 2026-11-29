/**
 * Painted scene (docs/design/premium/STYLE_GUIDE.md §1, ART_BRIEF.md §6):
 * a plate drawn with `cover` from its focal point, edge to edge, with the
 * top scrim, lamplight, vignette and the handoff gradient into the paper
 * panel. Spots (students, objects) are stored in plate percentages and
 * mapped to the box with the brief's cover maths, so tags sit on the art at
 * any phone size. A camera push-in is the same maths with a zoom and a
 * different focal point (animated as background size / position).
 *
 * Stand-in plates until the commissioned paintings land; none shows Toki.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import PLATES from '../data/plates.json';
import { asset } from '../ui';

export interface Pt { x: number; y: number }
/**
 * `tag`: where the name tag may sit, in order, in ART space (R4-m1): the plate is not mirrored in
 * Arabic, so 'side-l' / 'side-r' are the picture's left / right. ('side-start' / 'side-end' are read
 * as logical sides for older data.) When none fits, the tag is a dot on the head.
 */
export type TagPlace = 'above' | 'below' | 'side-l' | 'side-r' | 'side-start' | 'side-end';
export interface PlateSpot { kind: 'student' | 'object'; head?: Pt; figure?: Pt; focus?: { x: number; y: number; w: number; h: number }; at?: Pt; tag?: TagPlace | TagPlace[] }
export interface Plate { file: string; w: number; h: number; focal: Pt; spots: Record<string, PlateSpot>; standIn?: boolean }

export const plates = PLATES as unknown as Record<string, Plate>;
/** The classroom plate every universe scenario uses until the phase plates (CLS-02..04) land. */
export const CLASSROOM = 'CLS-01';
export const plate = (id: string = CLASSROOM): Plate => plates[id] ?? plates[CLASSROOM];

export interface Camera { zoom: number; focal: Pt }
export interface Layout { s: number; ox: number; oy: number; bw: number; bh: number }

/** The brief's cover maths: scale, offsets; px for a plate point. */
export function coverLayout(p: Plate, bw: number, bh: number, cam?: Camera): Layout {
  const s = Math.max(bw / p.w, bh / p.h) * (cam?.zoom ?? 1);
  const f = cam?.focal ?? p.focal;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const ox = clamp(bw / 2 - (f.x / 100) * p.w * s, bw - p.w * s, 0);
  const oy = clamp(bh / 2 - (f.y / 100) * p.h * s, bh - p.h * s, 0);
  return { s, ox, oy, bw, bh };
}
export const toPx = (p: Plate, l: Layout, pt: Pt) => ({ x: l.ox + (pt.x / 100) * p.w * l.s, y: l.oy + (pt.y / 100) * p.h * l.s });

/** A camera pushed in on a spot's focus box (investigation), or settled on an object (tasks). */
export function cameraOn(p: Plate, id: string | null | undefined, kind: 'focus' | 'task'): Camera | undefined {
  const sp = id ? p.spots[id] : undefined;
  if (!sp) return undefined;
  if (sp.focus) return { zoom: kind === 'focus' ? 1.18 : 1.1, focal: { x: sp.focus.x + sp.focus.w / 2, y: sp.focus.y + sp.focus.h / 2 } };
  if (sp.at) return { zoom: 1.12, focal: sp.at };
  return undefined;
}

/** Measures a box (resize-aware). */
export function useBox(ref: RefObject<HTMLElement | null>): { w: number; h: number } {
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    read();
    const RO = (window as unknown as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    if (RO) { const ro = new RO(read); ro.observe(el); return () => ro.disconnect(); }
    window.addEventListener('resize', read);
    const t = window.setInterval(read, 500); // iOS 12: no ResizeObserver; scene height follows vh
    return () => { window.removeEventListener('resize', read); window.clearInterval(t); };
  }, [ref]);
  return box;
}

interface Props {
  plateId?: string;
  camera?: Camera;
  /** Breathing light pools behind these students (unread). */
  breathe?: string[];
  /** Ken Burns idle drift (scenes); off for films that animate their own camera. */
  drift?: boolean;
  /** A film's camera move over the beat: 5% push-in, 135% push-in, pull-back, drift toward a pair. */
  kb?: 'push5' | 'push135' | 'pull' | 'drift2';
  kbSeconds?: number;
  label?: string;
  className?: string;
  /** Rendered over the art with the current layout (tags, rings, bubbles). */
  children?: (l: Layout, p: Plate) => ReactNode;
}

export function PaintedScene({ plateId, camera, breathe = [], drift = true, kb, kbSeconds = 8, label, className = '', children }: Props) {
  const p = plate(plateId);
  const ref = useRef<HTMLDivElement>(null);
  const box = useBox(ref);
  const l = coverLayout(p, box.w || 390, box.h || 480, camera);
  return (
    <div ref={ref} className={'ps ' + className} role={label ? 'img' : undefined} aria-label={label} data-plate={plateId ?? CLASSROOM}>
      <div className={'ps__img' + (drift && !kb ? ' ps__img--drift' : '') + (kb ? ' ps__img--' + kb : '')}
        style={{ backgroundImage: `url("${asset(p.file)}")`, backgroundSize: `${p.w * l.s}px ${p.h * l.s}px`, backgroundPosition: `${l.ox}px ${l.oy}px`,
          animationDuration: kb ? kbSeconds + 's' : undefined, WebkitAnimationDuration: kb ? kbSeconds + 's' : undefined } as React.CSSProperties} />
      <div className="ps__lamp" aria-hidden="true" />
      {breathe.map((id, i) => {
        const sp = p.spots[id];
        if (!sp?.figure) return null;
        const c = toPx(p, l, sp.figure);
        const r = Math.max(48, 0.11 * p.w * l.s);
        return <i key={id} className="ps__breath" aria-hidden="true" style={{ left: c.x - r / 2, top: c.y - r / 2, width: r, height: r, animationDelay: `${i * 1.2}s` }} />;
      })}
      <div className="ps__vignette" aria-hidden="true" />
      <div className="ps__scrim" aria-hidden="true" />
      <div className="ps__handoff" aria-hidden="true" />
      {p.standIn && <span className="ps__standin" aria-hidden="true">stand-in art</span>}
      {children?.(l, p)}
    </div>
  );
}

/** A portrait crop of a student from the plate (cue rows, Mariam's thought). */
export function Portrait({ id, plateId, size = 52, className = '' }: { id: string; plateId?: string; size?: number; className?: string }) {
  const p = plate(plateId);
  const sp = p.spots[id];
  // a tight focus box (head and shoulders, e.g. Omar's on the stand-in) frames the portrait exactly;
  // otherwise about 12% of the plate width around the head fills it
  const f = sp?.focus && sp.focus.w <= 15 ? sp.focus : undefined;
  const c = f ? { x: f.x + f.w / 2, y: f.y + f.h / 2 - 4 } : sp?.head ?? sp?.at ?? p.focal;
  const s = f ? size / Math.max((f.w / 100) * p.w, (f.h / 100) * p.h) : size / (0.12 * p.w);
  const x = size / 2 - (c.x / 100) * p.w * s;
  const y = size / 2 - ((c.y + 4) / 100) * p.h * s;
  return <span className={'ps-portrait ' + className} aria-hidden="true"
    style={{ width: size, height: size, backgroundImage: `url("${asset(p.file)}")`, backgroundSize: `${p.w * s}px ${p.h * s}px`, backgroundPosition: `${x}px ${y}px` }} />;
}
