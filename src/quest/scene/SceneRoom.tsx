/**
 * The painted room, full screen (SCENE_FIRST.md rules 1, 2, 3, 6): the painting under a clamped
 * camera (pan and push like film, a slow idle drift), state changes as a crossfade, the live board
 * text, warm light and the decision dim, the decider's ring, and one named speech bubble anchored
 * to the speaker's head. Pure view: the director (SceneMission) says what to show.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { isReduced, speed } from '../motion';
import { camPoint, camTransform, srcOf, stateOf, type Cam, type Room, type Who } from './states';

export interface SpokenLine { key: number; who: Who; name: string; text: string; thought?: boolean; teacher?: boolean; full?: boolean }
export interface BoardText { key: string; lines: string[]; tone: 'ok' | 'plain'; ticks?: number; ltr?: boolean }

interface Props {
  room: Room;
  state: string;
  cam: Cam;
  /** Where the camera's point sits vertically (fraction of the screen height). */
  anchor?: number;
  board: BoardText | null;
  warm: boolean;
  dim: boolean;
  ring: Who | null;
  bubble: SpokenLine | null;
  caption: string | null;
  dir: 'ltr' | 'rtl';
  label: string;
  /** Digits on the boards (Arabic-Indic in Arabic, kept left-to-right). */
  num?: (s: string) => string;
}

function useViewport() {
  const [v, setV] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const f = () => setV({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', f);
    window.addEventListener('orientationchange', f);
    return () => { window.removeEventListener('resize', f); window.removeEventListener('orientationchange', f); };
  }, []);
  return v;
}

let layerN = 0;

export function SceneRoom({ room, state, cam, anchor = 0.42, board, warm, dim, ring, bubble, caption, dir, label, num = (x) => x }: Props) {
  const vp = useViewport();
  const s = stateOf(room, state);
  const src = srcOf(room, s);
  const p = camPoint(room, s, cam);
  const t = camTransform(room, p, vp.w, vp.h, anchor);
  const reduced = isReduced();

  /* ---- state crossfade: the new painting fades in over the old one once it has loaded ---- */
  const [layers, setLayers] = useState<{ src: string; k: number; on: boolean }[]>(() => [{ src, k: ++layerN, on: true }]);
  useEffect(() => {
    if (layers[layers.length - 1]?.src === src) return;
    let live = true;
    const img = new Image();
    const go = () => {
      if (!live) return;
      const k = ++layerN;
      setLayers((l) => [...l.slice(-1), { src, k, on: reduced }]);
      if (!reduced) window.requestAnimationFrame(() => window.requestAnimationFrame(() => setLayers((l) => l.map((x) => (x.k === k ? { ...x, on: true } : x)))));
      window.setTimeout(() => { if (live) setLayers((l) => l.filter((x) => x.k >= k)); }, reduced ? 0 : 700 / speed);
    };
    img.onload = go; img.onerror = go; img.src = src;
    return () => { live = false; };
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---- camera ---- */
  const camMs = reduced ? 0 : Math.round(1600 / speed);
  const stageStyle: React.CSSProperties = {
    width: room.w, height: room.h,
    WebkitTransform: `translate(${t.tx}px, ${t.ty}px) scale(${t.S})`, transform: `translate(${t.tx}px, ${t.ty}px) scale(${t.S})`,
    WebkitTransition: camMs ? `-webkit-transform ${camMs}ms cubic-bezier(.45,.05,.2,1)` : 'none',
    transition: camMs ? `transform ${camMs}ms cubic-bezier(.45,.05,.2,1)` : 'none',
  };

  /* ---- board text, fitted to the state's board rect (image px) ---- */
  let boardEl: React.ReactNode = null;
  if (board && s.board) {
    const [bx, by, bw, bh] = s.board;
    const n = board.lines.length + (board.ticks ? 1 : 0);
    const longest = Math.max(...board.lines.map((l) => Array.from(l.replace(/\u200E/g, '')).length));
    const fs = Math.max(10, Math.min(25, (bh / n) / 1.18, bw / (longest * 0.56)));
    boardEl = (
      <div className={'sf-board' + (s.lit ? ' is-lit' : '') + (board.tone === 'ok' ? ' is-ok' : '')} key={board.key} data-board={board.key}
        style={{ left: bx, top: by, width: bw, height: bh, fontSize: fs }} dir={board.ltr ? 'ltr' : undefined}>
        {board.lines.map((l, i) => <span key={i} className="sf-board__l">{l}</span>)}
        {board.ticks ? <span className="sf-board__ticks" aria-hidden="true">{'✓ ✓ ✓'.slice(0, board.ticks * 2 - 1)}</span> : null}
      </div>
    );
  }

  /* ---- the ring on the decider ---- */
  const at = (w: Who, dy = 0) => { const h = s.heads[w]; return h ? { x: t.tx + h[0] * t.S, y: t.ty + (h[1] + dy) * t.S } : null; };
  const ringAt = ring ? at(ring, 40) : null;

  return (
    <div className={'sf-room' + (warm ? ' is-warm' : '') + (dim ? ' is-dim' : '')} data-state={s.state} data-asked={state} aria-label={label} role="img">
      <div className="sf-stage" style={stageStyle} data-cam={Array.isArray(cam) ? cam.join(',') : cam}>
        <div className={'sf-drift' + (reduced ? '' : ' is-on')}>
          {layers.map((l) => <img key={l.k} className={'sf-paint' + (l.on ? ' is-on' : '')} src={l.src} alt="" draggable={false} style={{ width: room.w, height: room.h }} />)}
          {boardEl}
          {s.minis?.map((mb, i) => {
            const [x, y, w, hh] = mb.rect;
            const tx = num(mb.text);
            return <div key={s.state + i} className="sf-board sf-mini is-lit" dir="ltr" data-mini={mb.who ?? i}
              style={{ left: x, top: y, width: w, height: hh, fontSize: Math.min(hh * 0.62, w / (Array.from(mb.text).length * 0.62)) }}>{tx}</div>;
          })}
        </div>
      </div>
      <div className="sf-light" aria-hidden="true" />
      <div className="sf-vignette" aria-hidden="true" />
      {ringAt && <div className="sf-ring" style={{ left: ringAt.x, top: ringAt.y }} aria-hidden="true" />}
      {bubble && <Bubble line={bubble} anchor={at(bubble.who, -34 / 1.6)} vw={vp.w} dir={dir} />}
      {caption && <p className="sf-caption" key={caption}>{caption}</p>}
    </div>
  );
}

/** A named bubble above the speaker's head; it types on (whole under reduced motion). */
function Bubble({ line, anchor, vw, dir }: { line: SpokenLine; anchor: { x: number; y: number } | null; vw: number; dir: 'ltr' | 'rtl' }) {
  const ref = useRef<HTMLDivElement>(null);
  const [h, setH] = useState(80);
  const [on, setOn] = useState(false);
  const chars = Array.from(line.text);
  const [n, setN] = useState(line.full || isReduced() ? chars.length : 0);
  useEffect(() => {
    setOn(false);
    const r = window.requestAnimationFrame(() => setOn(true));
    if (line.full || isReduced()) { setN(chars.length); return () => window.cancelAnimationFrame(r); }
    setN(0);
    let i = 0;
    const iv = window.setInterval(() => { i += 1; setN(i); if (i >= chars.length) window.clearInterval(iv); }, 30 / speed);
    return () => { window.clearInterval(iv); window.cancelAnimationFrame(r); };
  }, [line.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (line.full) setN(chars.length); }, [line.full]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (ref.current) setH(ref.current.offsetHeight); });
  if (!anchor) return null;
  const half = Math.min(125, (vw - 24) / 2);
  const left = Math.min(vw - 12 - half, Math.max(12 + half, anchor.x));
  const top = Math.max(64 + h, anchor.y);
  const tail = Math.min(88, Math.max(12, 50 + ((anchor.x - left) / (half * 2)) * 100));
  return (
    <div ref={ref} className={'sf-bubble' + (on ? ' is-on' : '') + (line.teacher ? ' is-t' : ' is-s') + (line.thought ? ' is-thought' : '')}
      style={{ left, top, ['--tail' as string]: tail + '%' }} data-who={line.who} data-ay={Math.round(anchor.y + 34 / 1.6)} dir={dir} role="status">
      <span className="sf-bubble__who">{line.name}</span>
      {/* the whole line holds the size; the typed part shows over it */}
      <span className="sf-bubble__tx"><span className="sf-bubble__ghost" aria-hidden="true">{line.text}</span><span className="sf-bubble__typed">{chars.slice(0, n).join('')}</span></span>
    </div>
  );
}
