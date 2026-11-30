/**
 * The doc's four interactions, made tactile (DIRECTION.md §2). Each gets display
 * items in their seeded order (no answer key) and returns an Answer of ids.
 * MCQ: cards dealt in, select, confirm. Order: lift/tilt/snap drag + up/down.
 * Drop-downs: a sentence that assembles itself. Match: tap-tap glowing lines + drag.
 * Recovery: `flagged` marks the parts that still need a look; `locked` greys out tried options.
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPE } from 'react';
import { gsap } from 'gsap';
import { useLocale } from '../../i18n/LocaleContext';
import type { Option } from '../data/types';
import type { Answer } from '../engine/run';
import { isReduced, T } from '../anim/motion';
import { haptic } from '../../teacher/haptics';
import { S, fmt } from '../strings';

interface Common { flagged?: string[]; locked?: string[]; onSubmit: (a: Answer) => void; confirmLabel?: string }

function useDealIn(sel: string, deps: unknown[] = []) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current || isReduced()) return;
    const els = box.current.querySelectorAll(sel);
    gsap.fromTo(els, { y: 26, opacity: 0, rotation: (i: number) => (i % 2 ? 2 : -2) }, { y: 0, opacity: 1, rotation: 0, duration: T.deal, stagger: T.stagger, ease: 'back.out(1.4)', clearProps: 'transform,opacity' });
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return box;
}

function Confirm({ disabled, onClick, label }: { disabled: boolean; onClick: () => void; label?: string }) {
  const { tx } = useLocale();
  return <button type="button" className="qs-btn qs-btn--primary qs-confirm" disabled={disabled} onClick={() => { haptic.decide(); onClick(); }}>{label ?? tx(S.confirm)}</button>;
}

/* ---------------- MCQ ---------------- */
export function Mcq({ items, flagged = [], locked = [], onSubmit, confirmLabel }: Common & { items: Option[] }) {
  const { tx } = useLocale();
  const [sel, setSel] = useState<string | null>(null);
  const box = useDealIn('.qs-opt');
  return (
    <div className="qs-int qs-int--mcq">
      <p className="qs-how">{tx(S.mcqHow)}</p>
      <div className="qs-opts" role="radiogroup" ref={box}>
        {items.map((o, i) => (
          <button key={o.id} type="button" role="radio" aria-checked={sel === o.id} disabled={locked.includes(o.id)} data-opt={o.id}
            className={'qs-opt' + (sel === o.id ? ' is-on' : '') + (flagged.includes(o.id) ? ' is-flagged' : '')}
            onClick={() => { haptic.tap(); setSel(o.id); }}>
            <span className="qs-opt__key" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
            <span className="qs-opt__txt">{tx(o.text)}</span>
          </button>
        ))}
      </div>
      <Confirm disabled={!sel} label={confirmLabel} onClick={() => sel && onSubmit({ kind: 'mcq', choice: sel })} />
    </div>
  );
}

/* ---------------- Order ---------------- */
export function Order({ items, flagged = [], onSubmit, confirmLabel }: Common & { items: Option[] }) {
  const { tx } = useLocale();
  const [order, setOrder] = useState(items.map((x) => x.id));
  const [drag, setDrag] = useState<string | null>(null);
  const els = useRef<Record<string, HTMLLIElement | null>>({});
  const st = useRef({ y0: 0, id: '' });
  const box = useDealIn('.qs-card');
  const byId = (id: string) => items.find((x) => x.id === id)!;

  const move = (id: string, d: -1 | 1) => {
    const i = order.indexOf(id), j = i + d;
    if (j < 0 || j >= order.length) return;
    haptic.tap();
    const next = order.slice(); [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const down = (e: RPE<HTMLElement>, id: string) => {
    if ((e.target as HTMLElement).closest('button')) return;
    st.current = { y0: e.clientY, id };
    setDrag(id);
    haptic.tap();
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const moveP = (e: RPE<HTMLElement>) => {
    const id = st.current.id;
    if (!drag || drag !== id) return;
    const el = els.current[id];
    if (!el) return;
    const dy = e.clientY - st.current.y0;
    el.style.transform = `translateY(${dy}px) rotate(${Math.max(-3, Math.min(3, dy / 30))}deg) scale(1.03)`;
    const i = order.indexOf(id);
    const nb = dy > 0 ? order[i + 1] : order[i - 1];
    const ne = nb ? els.current[nb] : null;
    if (ne) {
      const h = ne.getBoundingClientRect().height + 8;
      if (Math.abs(dy) > h / 2) {
        const next = order.slice(); const j = dy > 0 ? i + 1 : i - 1; [next[i], next[j]] = [next[j], next[i]];
        st.current.y0 += dy > 0 ? h : -h;
        el.style.transform = `translateY(${e.clientY - st.current.y0}px) scale(1.03)`;
        haptic.tap();
        setOrder(next);
      }
    }
  };
  const up = () => {
    const el = els.current[st.current.id];
    // snap: the card settles into its slot (CSS transition on .qs-card)
    if (el) el.style.transform = '';
    setDrag(null);
  };
  return (
    <div className="qs-int qs-int--order" ref={box}>
      <p className="qs-how">{tx(S.orderHow)}</p>
      <ol className="qs-cards">
        {order.map((id, i) => (
          <li key={id} ref={(el) => { els.current[id] = el; }} data-card={id}
            className={'qs-card' + (drag === id ? ' is-drag' : '') + (flagged.includes(id) ? ' is-flagged' : '')}
            onPointerDown={(e) => down(e, id)} onPointerMove={moveP} onPointerUp={up} onPointerCancel={up}>
            <span className="qs-card__n" aria-hidden="true">{i + 1}</span>
            <span className="qs-card__txt">{tx(byId(id).text)}</span>
            <span className="qs-card__arrows">
              <button type="button" className="qs-arrow" disabled={i === 0} aria-label={tx(S.moveUp) + ': ' + tx(byId(id).text)} onClick={() => move(id, -1)}>▲</button>
              <button type="button" className="qs-arrow" disabled={i === order.length - 1} aria-label={tx(S.moveDown) + ': ' + tx(byId(id).text)} onClick={() => move(id, 1)}>▼</button>
            </span>
            <span className="qs-sr">{fmt(tx(S.positionN), { n: i + 1 })}</span>
          </li>
        ))}
      </ol>
      <Confirm disabled={false} label={confirmLabel} onClick={() => onSubmit({ kind: 'order', order })} />
    </div>
  );
}

/* ---------------- Drop-downs ---------------- */
const lowerFirst = (s: string) => (s.length > 1 && /[A-Z]/.test(s[0]) && !/[A-Z]/.test(s[1]) ? s[0].toLowerCase() + s.slice(1) : s);

export function Dropdown({ template, slots, flagged = [], onSubmit, confirmLabel }: Common & { template: string; slots: [Option[], Option[]] }) {
  const { tx, lang } = useLocale();
  const [picks, setPicks] = useState<[string | null, string | null]>([null, null]);
  const [open, setOpen] = useState<0 | 1 | null>(0);
  const parts = template.split(/(\{1\}|\{2\})/);
  const listRef = useDealIn('.qs-choice', [open]);
  const pick = (k: 0 | 1, id: string) => {
    haptic.tap();
    const next: [string | null, string | null] = [...picks] as [string | null, string | null];
    next[k] = id;
    setPicks(next);
    setOpen(k === 0 && !next[1] ? 1 : null);
  };
  return (
    <div className="qs-int qs-int--drop">
      <p className="qs-how">{tx(S.dropHow)}</p>
      <p className="qs-sentence">
        {parts.map((p, i) => {
          if (p !== '{1}' && p !== '{2}') return <span key={i}>{p}</span>;
          const k = p === '{1}' ? 0 : 1;
          const chosen = slots[k].find((x) => x.id === picks[k]);
          // EN: a filled option mid-sentence starts lowercase ("use targeted questioning"); acronyms and Arabic unchanged
          const mid = parts.slice(0, i).join('').trim().length > 0;
          const shown = chosen ? (lang === 'en' && mid ? lowerFirst(tx(chosen.text)) : tx(chosen.text)) : '';
          return (
            <button key={i} type="button" data-slot={k + 1} aria-expanded={open === k} aria-haspopup="listbox"
              className={'qs-slot' + (chosen ? ' is-filled' : '') + (open === k ? ' is-open' : '') + (flagged.includes(String(k + 1)) ? ' is-flagged' : '')}
              onClick={() => { haptic.tap(); setOpen(open === k ? null : (k as 0 | 1)); }}>
              {chosen ? shown : tx(S.choose)}
            </button>
          );
        })}
      </p>
      {open !== null && (
        <div className="qs-choices" role="listbox" aria-label={tx(S.choose)} ref={listRef} data-for={open + 1}>
          {slots[open].map((o) => (
            <button key={o.id} type="button" role="option" aria-selected={picks[open] === o.id} data-choice={o.id}
              className={'qs-choice' + (picks[open] === o.id ? ' is-on' : '')} onClick={() => pick(open, o.id)}>{tx(o.text)}</button>
          ))}
        </div>
      )}
      <Confirm disabled={!picks[0] || !picks[1]} label={confirmLabel} onClick={() => picks[0] && picks[1] && onSubmit({ kind: 'dropdown', picks: [picks[0], picks[1]] })} />
    </div>
  );
}

/* ---------------- Match ---------------- */
export function Match({ groups, responses, flagged = [], onSubmit, confirmLabel }: Common & { groups: Option[]; responses: Option[] }) {
  const { tx, dir } = useLocale();
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [lines, setLines] = useState<{ g: string; x1: number; y1: number; x2: number; y2: number }[]>([]);
  const [rubber, setRubber] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const dragFrom = useRef<string | null>(null);
  const dragStart = useRef({ x: 0, y: 0, moved: false });

  const anchor = (el: Element, side: 'out' | 'in') => {
    const w = wrap.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const rightSide = (side === 'out') !== (dir === 'rtl');
    return { x: (rightSide ? r.right : r.left) - w.left, y: r.top + r.height / 2 - w.top };
  };
  const layout = () => {
    if (!wrap.current) return;
    setLines(Object.entries(pairs).flatMap(([g, r]) => {
      const ge = wrap.current!.querySelector(`[data-group="${g}"]`), re = wrap.current!.querySelector(`[data-response="${r}"]`);
      if (!ge || !re) return [];
      const a = anchor(ge, 'out'), b = anchor(re, 'in');
      return [{ g, x1: a.x, y1: a.y, x2: b.x, y2: b.y }];
    }));
  };
  useLayoutEffect(layout, [pairs, dir]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => layout(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); });

  const connect = (g: string, r: string) => {
    haptic.tap();
    const next = { ...pairs };
    for (const k of Object.keys(next)) if (next[k] === r) delete next[k];
    next[g] = r;
    setPairs(next);
    setSel(null);
  };
  const tapGroup = (g: string) => {
    if (dragStart.current.moved) { dragStart.current.moved = false; return; }
    haptic.tap();
    if (pairs[g]) { const next = { ...pairs }; delete next[g]; setPairs(next); setSel(g); return; }
    setSel(sel === g ? null : g);
  };
  const tapResponse = (r: string) => { if (sel) connect(sel, r); };
  const gDown = (e: RPE<HTMLButtonElement>, g: string) => {
    dragFrom.current = g;
    dragStart.current = { x: e.clientX, y: e.clientY, moved: false };
    const a = anchor(e.currentTarget, 'out');
    setRubber({ x1: a.x, y1: a.y, x2: a.x, y2: a.y });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const gMove = (e: RPE<HTMLButtonElement>) => {
    if (!dragFrom.current || !rubber || !wrap.current) return;
    const w = wrap.current.getBoundingClientRect();
    if (Math.hypot(e.clientX - dragStart.current.x, e.clientY - dragStart.current.y) > 10) dragStart.current.moved = true;
    if (!dragStart.current.moved) return;
    setRubber({ ...rubber, x2: e.clientX - w.left, y2: e.clientY - w.top });
  };
  const gUp = (e: RPE<HTMLButtonElement>) => {
    const g = dragFrom.current;
    dragFrom.current = null;
    setRubber(null);
    if (!g || !dragStart.current.moved) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-response]');
    if (hit) { e.preventDefault(); connect(g, hit.getAttribute('data-response')!); }
  };
  const used = new Set(Object.values(pairs));
  const all = groups.every((g) => pairs[g.id]);
  const curve = (l: { x1: number; y1: number; x2: number; y2: number }) => { const mx = (l.x1 + l.x2) / 2; return `M${l.x1} ${l.y1} C${mx} ${l.y1} ${mx} ${l.y2} ${l.x2} ${l.y2}`; };
  return (
    <div className="qs-int qs-int--match">
      <p className="qs-how">{tx(S.matchHow)}</p>
      <div className="qs-match" ref={wrap}>
        <svg className="qs-match__lines" aria-hidden="true">
          {lines.map((l) => <path key={l.g} className={'qs-line' + (flagged.includes(l.g) ? ' is-flagged' : '')} d={curve(l)} />)}
          {rubber && <path className="qs-line qs-line--rubber" d={curve(rubber)} />}
        </svg>
        <div className="qs-match__col" role="group" aria-label={tx(S.groups)}>
          {groups.map((g) => (
            <button key={g.id} type="button" data-group={g.id} aria-pressed={sel === g.id}
              className={'qs-mi qs-mi--g' + (sel === g.id ? ' is-on' : '') + (pairs[g.id] ? ' is-paired' : '') + (flagged.includes(g.id) ? ' is-flagged' : '')}
              onClick={() => tapGroup(g.id)} onPointerDown={(e) => gDown(e, g.id)} onPointerMove={gMove} onPointerUp={gUp}>
              {tx(g.text)}
            </button>
          ))}
        </div>
        <div className="qs-match__col" role="group" aria-label={tx(S.responses)}>
          {responses.map((r) => (
            <button key={r.id} type="button" data-response={r.id}
              className={'qs-mi qs-mi--r' + (used.has(r.id) ? ' is-paired' : '') + (sel ? ' is-target' : '')} onClick={() => tapResponse(r.id)}>
              {tx(r.text)}
            </button>
          ))}
        </div>
      </div>
      <p className="qs-how qs-how--small">{tx(S.unmatch)}</p>
      <Confirm disabled={!all} label={confirmLabel} onClick={() => onSubmit({ kind: 'match', pairs })} />
    </div>
  );
}
