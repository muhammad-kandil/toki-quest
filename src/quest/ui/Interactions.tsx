/**
 * The doc's four interactions in Layla's skins (STYLE_GUIDE §6). Each gets display items
 * in their seeded order (no answer key) and returns an Answer of ids.
 *  - MCQ: paper cards dealt in, letter medallions assigned after the shuffle, select lifts.
 *  - Order: four numbered wells holding the shuffled cards; drag (lift, tilt, spring, snap) or ▲▼.
 *  - Drop-downs: a serif sentence with inline pills, a bottom-sheet picker, a hidden native <select>.
 *  - Match: face-strip groups → responses with glowing lines (tap-tap or drag); stacked under 360 px.
 * Recovery: `flagged` marks parts that still need a look; `locked` greys out tried options.
 * Never: no ticks or crosses on cards. The outcome is told by the room.
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPE } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { useLocale } from '../../i18n/LocaleContext';
import type { Option } from '../data/types';
import type { Answer } from '../engine/run';
import { dur, ease, isReduced } from '../motion';
import { haptic } from '../../teacher/haptics';
import { S, fmt, fmtNum } from '../strings';
import { QIcon } from './icons';

interface Common { flagged?: string[]; locked?: string[]; onSubmit: (a: Answer) => void; confirmLabel?: string }

/** Card deal (§3.10): from y +60, ±3°, staggered 70 ms, 2 px overshoot. Reduced: fade and place. */
export function useDealIn(sel: string, deps: unknown[] = []) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current) return;
    const els = box.current.querySelectorAll(sel);
    if (isReduced()) { gsap.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.15, clearProps: 'opacity' }); return; }
    gsap.fromTo(els, { y: 60, opacity: 0, rotation: (i: number) => (i % 2 ? 3 : -3) }, { y: 0, opacity: 1, rotation: 0, duration: dur.card, stagger: dur.stagger, ease: 'back.out(1.2)', clearProps: 'transform,opacity' });
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return box;
}

/**
 * Q-01: Confirm rides a sticky bar at the bottom edge whenever the sheet is taller than the screen
 * (STYLE_GUIDE §4 "Confirm is always visible"). An optional hint line sits in the bar above it.
 */
export function Confirm({ disabled, onClick, label, hint }: { disabled: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <div className="qs-confirm-bar">
      {hint && <p className="qs-how">{hint}</p>}
      <button type="button" className={'qs-btn qs-confirm' + (disabled ? ' is-wait' : '')} disabled={disabled} onClick={() => { haptic.decide(); onClick(); }}>
        <span>{label}</span>{!disabled && <span className="qs-chev"><QIcon name="next" size={17} /></span>}
      </button>
    </div>
  );
}

/** After a pick, scroll so the chosen element sits fully above the sticky Confirm bar (and below the top). */
export function revealAboveBar(el: Element | null, instant = false) {
  if (!el || el.closest('.qs-confirm-bar, .qs-hud, .qs-picker, .qs-topbar')) return;
  const run = () => {
    const r = el.getBoundingClientRect();
    const bar = document.querySelector('.qs-confirm-bar');
    const hud = document.querySelector('.qs-hud');
    const limit = window.innerHeight - (bar ? bar.getBoundingClientRect().height : 0) - 8;
    const top = (hud ? hud.getBoundingClientRect().bottom : 0) + 8;
    const behavior = instant || isReduced() ? 'auto' : 'smooth';
    if (r.bottom > limit) window.scrollBy({ top: r.bottom - limit, behavior });
    else if (r.top < top) window.scrollBy({ top: r.top - top, behavior });
  };
  window.requestAnimationFrame(run);
}

/** A cast member on a match group tile: the painted bust when it exists, else a class-colour initial disc. */
export interface CastFace { who: string; name: string; initial: string; src?: string }

const letters = (lang: string) => (lang === 'ar' ? ['أ', 'ب', 'ج', 'د', 'هـ'] : ['A', 'B', 'C', 'D', 'E']);

/* ---------------- MCQ ---------------- */
export function Mcq({ items, flagged = [], locked = [], onSubmit, confirmLabel, initial }: Common & { items: Option[]; initial?: string }) {
  const { tx, lang } = useLocale();
  const [sel, setSel] = useState<string | null>(initial ?? null);
  const box = useDealIn('.qs-opt');
  const L = letters(lang);
  return (
    <div className="qs-int qs-int--mcq">
      <div className={'qs-opts' + (sel ? ' has-sel' : '')} role="radiogroup" ref={box}>
        {items.map((o, i) => (
          <button key={o.id} type="button" role="radio" aria-checked={sel === o.id} disabled={locked.includes(o.id)} data-opt={o.id}
            className={'qs-card qs-opt' + (sel === o.id ? ' is-sel' : '') + (flagged.includes(o.id) ? ' is-flagged' : '')}
            onClick={(e) => { haptic.tap(); setSel(o.id); revealAboveBar(e.currentTarget); }}>
            <span className="qs-opt__let" aria-hidden="true">{L[i]}</span>
            <span className="qs-opt__tx">{tx(o.text)}</span>
          </button>
        ))}
      </div>
      <Confirm disabled={!sel} label={confirmLabel ?? tx(S.confirmKind.mcq)} onClick={() => sel && onSubmit({ kind: 'mcq', choice: sel })} />
    </div>
  );
}

/* ---------------- Order ---------------- */
export function Order({ items, flagged = [], onSubmit, confirmLabel, initial }: Common & { items: Option[]; initial?: string[] }) {
  const { tx, lang } = useLocale();
  const [order, setOrder] = useState(() => (initial && initial.length === items.length && items.every((x) => initial.includes(x.id)) ? initial.slice() : items.map((x) => x.id)));
  const [drag, setDrag] = useState<string | null>(null);
  const els = useRef<Record<string, HTMLDivElement | null>>({});
  const tops = useRef<Record<string, number>>({});
  const st = useRef({ y0: 0, id: '', last: 0 });
  const box = useDealIn('.qs-card');
  const byId = (id: string) => items.find((x) => x.id === id)!;

  // other cards slide out of the way (FLIP, 220 ms spring)
  const remember = () => { for (const id of order) { const e = els.current[id]; if (e) tops.current[id] = e.parentElement!.getBoundingClientRect().top; } };
  useLayoutEffect(() => {
    for (const id of order) {
      const e = els.current[id];
      if (!e || id === st.current.id && drag) continue;
      const was = tops.current[id];
      if (was === undefined) continue;
      const now = e.parentElement!.getBoundingClientRect().top;
      if (Math.abs(was - now) > 1 && !isReduced()) gsap.fromTo(e, { y: was - now }, { y: 0, duration: dur.ui, ease: ease.spring, clearProps: 'transform' });
    }
    tops.current = {};
  }, [order]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = (id: string, d: -1 | 1) => {
    const i = order.indexOf(id), j = i + d;
    if (j < 0 || j >= order.length) return;
    haptic.tap();
    remember();
    const next = order.slice(); [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const down = (e: RPE<HTMLElement>, id: string) => {
    if ((e.target as HTMLElement).closest('button')) return;
    st.current = { y0: e.clientY, id, last: e.clientY };
    setDrag(id);
    haptic.tap();
    const el = els.current[id];
    if (el && !isReduced()) gsap.to(el, { scale: 1.03, duration: 0.16, ease: ease.out });
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const moveP = (e: RPE<HTMLElement>) => {
    const id = st.current.id;
    if (!drag || drag !== id) return;
    const el = els.current[id];
    if (!el) return;
    const dy = e.clientY - st.current.y0;
    const tilt = isReduced() ? 0 : Math.max(-1.5, Math.min(1.5, (e.clientY - st.current.last) / 4));
    st.current.last = e.clientY;
    gsap.set(el, { y: dy, rotation: tilt });
    const i = order.indexOf(id);
    const nb = dy > 0 ? order[i + 1] : order[i - 1];
    const ne = nb ? els.current[nb] : null;
    if (ne) {
      const h = ne.parentElement!.getBoundingClientRect().height + 9;
      if (Math.abs(dy) > h / 2) {
        remember();
        const next = order.slice(); const j = dy > 0 ? i + 1 : i - 1; [next[i], next[j]] = [next[j], next[i]];
        st.current.y0 += dy > 0 ? h : -h;
        gsap.set(el, { y: e.clientY - st.current.y0 });
        haptic.tap();
        setOrder(next);
      }
    }
  };
  const up = () => {
    const el = els.current[st.current.id];
    // snap: settles into its well with a 4 px overshoot
    if (el) gsap.to(el, { y: 0, rotation: 0, scale: 1, duration: isReduced() ? 0.01 : 0.26, ease: ease.spring, clearProps: 'transform' });
    setDrag(null);
    st.current.id = '';
  };
  return (
    <div className="qs-int qs-int--order" ref={box}>
      <ol className="qs-wells">
        {order.map((id, i) => (
          <li key={id} className="qs-well">
            <span className="qs-well__n" aria-hidden="true">{fmtNum(lang, i + 1)}</span>
            <div ref={(el) => { els.current[id] = el; }} data-card={id}
              className={'qs-card qs-oc' + (drag === id ? ' is-lift' : '') + (flagged.includes(id) ? ' is-flagged' : '')}
              onPointerDown={(e) => down(e, id)} onPointerMove={moveP} onPointerUp={up} onPointerCancel={up}>
              <span className="qs-oc__tx">{tx(byId(id).text)}</span>
              <span className="qs-oc__ud">
                <button type="button" className="qs-arrow" disabled={i === 0} aria-label={tx(S.moveUp) + ': ' + tx(byId(id).text)} onClick={() => move(id, -1)}><QIcon name="up" size={16} /></button>
                <button type="button" className="qs-arrow" disabled={i === order.length - 1} aria-label={tx(S.moveDown) + ': ' + tx(byId(id).text)} onClick={() => move(id, 1)}><QIcon name="down" size={16} /></button>
              </span>
              <span className="qs-oc__hd" aria-hidden="true">⋮⋮</span>
              <span className="qs-sr">{fmt(tx(S.positionN), { n: i + 1 })}</span>
            </div>
          </li>
        ))}
      </ol>
      <Confirm disabled={false} hint={tx(S.orderHint)} label={confirmLabel ?? tx(S.confirmKind.order)} onClick={() => onSubmit({ kind: 'order', order })} />
    </div>
  );
}

/* ---------------- Picker (bottom sheet) ---------------- */
function Picker({ title, forKey, onClose, children }: { title: string; forKey: string; onClose: () => void; children: React.ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isReduced()) return;
    gsap.fromTo(sheet.current, { yPercent: 100 }, { yPercent: 0, duration: dur.card, ease: ease.out, clearProps: 'transform' });
    gsap.fromTo(dim.current, { opacity: 0 }, { opacity: 1, duration: dur.ui });
  }, [forKey]);
  // QA m-3: focus moves into the sheet on open, Escape closes it, focus returns to what opened it
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const first = sheet.current?.querySelector<HTMLElement>('[aria-selected="true"], button');
    try { first?.focus({ preventScroll: true }); } catch { first?.focus(); }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); try { back?.focus({ preventScroll: true }); } catch { /* ignore */ } };
  }, [forKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const host = typeof document !== 'undefined' ? document.querySelector('.quest-app') : null;
  const ui = (
    <>
      <div className="qs-dimmer" ref={dim} onClick={onClose} aria-hidden="true" />
      <div className="qs-picker qs-choices" role="listbox" aria-label={title} ref={sheet} data-for={forKey}>
        <div className="qs-grab" aria-hidden="true" />
        <p className="qs-eyebrow qs-eyebrow--muted">{title}</p>
        {children}
      </div>
    </>
  );
  return host ? createPortal(ui, host) : ui;
}

/* ---------------- Drop-downs ---------------- */
const lowerFirst = (s: string) => (s.length > 1 && /[A-Z]/.test(s[0]) && !/[A-Z]/.test(s[1]) ? s[0].toLowerCase() + s.slice(1) : s);

export function Dropdown({ template, slots, flagged = [], onSubmit, confirmLabel, initial }: Common & { template: string; slots: [Option[], Option[]]; initial?: [string, string] }) {
  const { tx, lang } = useLocale();
  const [picks, setPicks] = useState<[string | null, string | null]>(initial ? [initial[0], initial[1]] : [null, null]);
  const [open, setOpen] = useState<0 | 1 | null>(null);
  const pills = useRef<(HTMLButtonElement | null)[]>([]);
  const widths = useRef<number[]>([]);
  const parts = template.split(/(\{1\}|\{2\})/);

  // sentence re-flow (§3.18): the pill grows from its old width, the words after it follow
  useLayoutEffect(() => {
    pills.current.forEach((p, k) => {
      if (!p) return;
      const was = widths.current[k];
      const now = p.getBoundingClientRect().width;
      if (was && Math.abs(was - now) > 2 && !isReduced() && now < (p.parentElement?.getBoundingClientRect().width ?? 9999) - 4) gsap.fromTo(p, { width: was }, { width: now, duration: 0.26, ease: ease.out, clearProps: 'width' });
      widths.current[k] = now;
    });
  }, [picks]);

  const pick = (k: 0 | 1, id: string) => {
    haptic.tap();
    const next: [string | null, string | null] = [...picks] as [string | null, string | null];
    next[k] = id;
    setPicks(next);
    setOpen(k === 0 && !next[1] ? 1 : null);
    if (next[0] && next[1]) revealAboveBar(pills.current[1]?.closest('.qs-sent') ?? null);
  };
  const shown = (k: 0 | 1, i: number) => {
    const chosen = slots[k].find((x) => x.id === picks[k]);
    if (!chosen) return null;
    // EN: a filled option mid-sentence starts lowercase ("use targeted questioning"); acronyms and Arabic unchanged
    const mid = parts.slice(0, i).join('').trim().length > 0;
    return lang === 'en' && mid ? lowerFirst(tx(chosen.text)) : tx(chosen.text);
  };
  return (
    <div className="qs-int qs-int--drop">
      <p className="qs-sent">
        {parts.map((p, i) => {
          if (p !== '{1}' && p !== '{2}') return <span key={i}>{p}</span>;
          const k = (p === '{1}' ? 0 : 1) as 0 | 1;
          const txt = shown(k, i);
          return (
            <span key={i} className="qs-pillwrap">
              <button type="button" data-slot={k + 1} aria-expanded={open === k} aria-haspopup="listbox" ref={(e) => { pills.current[k] = e; }}
                className={'qs-slot' + (txt ? ' is-filled' : '') + (open === k ? ' is-open' : '') + (flagged.includes(String(k + 1)) ? ' is-flagged' : '')}
                onClick={() => { haptic.tap(); setOpen(open === k ? null : k); }}>
                <span>{txt ?? tx(S.choose)}</span><QIcon name="down" size={15} className="qs-slot__car" />
              </button>
              {/* the doc's "actual drop-down menus": a real <select> for screen readers and keyboards */}
              <select className="qs-sr" tabIndex={-1} aria-label={fmt(tx(S.blankN), { n: k + 1 })} value={picks[k] ?? ''} onChange={(e) => e.target.value && pick(k, e.target.value)}>
                <option value="">{tx(S.choose)}</option>
                {slots[k].map((o) => <option key={o.id} value={o.id}>{tx(o.text)}</option>)}
              </select>
            </span>
          );
        })}
      </p>
      {open !== null && (
        <Picker title={fmtNum(lang, fmt(tx(S.blankN), { n: open + 1 }))} forKey={String(open + 1)} onClose={() => setOpen(null)}>
          {slots[open].map((o) => (
            <button key={o.id} type="button" role="option" aria-selected={picks[open] === o.id} data-choice={o.id}
              className={'qs-card qs-choice' + (picks[open] === o.id ? ' is-sel' : '')} onClick={() => pick(open, o.id)}>{tx(o.text)}</button>
          ))}
        </Picker>
      )}
      <Confirm disabled={!picks[0] || !picks[1]} label={confirmLabel ?? tx(S.confirmKind.dropdown)} onClick={() => picks[0] && picks[1] && onSubmit({ kind: 'dropdown', picks: [picks[0], picks[1]] })} />
    </div>
  );
}

/* ---------------- Match ---------------- */
const narrow = () => { try { return window.matchMedia('(max-width: 359px)').matches; } catch { return false; } };
const chipOf = (s: string) => (/NCLE/.test(s) ? 'NCLE' : /Pathways/.test(s) ? 'Pathways' : /منصة ألف/.test(s) ? 'منصة ألف' : /مسارات/.test(s) ? 'مسارات ألف' : '');

export function Match({ groups, responses, flagged = [], onSubmit, confirmLabel, cast = {}, accent = '#4b2e83', initial }: Common & { groups: Option[]; responses: Option[]; cast?: Record<string, CastFace[]>; accent?: string; initial?: Record<string, string> }) {
  const { tx, lang, dir } = useLocale();
  const [pairs, setPairs] = useState<Record<string, string>>(() => ({ ...(initial ?? {}) }));
  const [sel, setSel] = useState<string | null>(null);
  const [say, setSay] = useState('');
  const [stacked, setStacked] = useState(narrow);
  const [lines, setLines] = useState<{ g: string; d: string }[]>([]);
  const [rubber, setRubber] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const drawn = useRef(new Set<string>());
  const dragFrom = useRef<string | null>(null);
  const dragStart = useRef({ x: 0, y: 0, moved: false });

  useEffect(() => { const f = () => setStacked(narrow()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);

  const sock = (el: Element | null) => {
    const s = el?.querySelector('.qs-sock');
    if (!s || !wrap.current) return null;
    const w = wrap.current.getBoundingClientRect(), r = s.getBoundingClientRect();
    return { x: r.left + r.width / 2 - w.left, y: r.top + r.height / 2 - w.top };
  };
  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => { const mx = (a.x + b.x) / 2; return `M${a.x.toFixed(1)} ${a.y.toFixed(1)} C${mx.toFixed(1)} ${a.y.toFixed(1)} ${mx.toFixed(1)} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; };
  const layout = () => {
    if (!wrap.current || stacked) { setLines([]); return; }
    setLines(Object.entries(pairs).flatMap(([g, r]) => {
      const a = sock(wrap.current!.querySelector(`[data-group="${g}"]`)), b = sock(wrap.current!.querySelector(`[data-response="${r}"]`));
      return a && b ? [{ g, d: curve(a, b) }] : [];
    }));
  };
  useLayoutEffect(layout, [pairs, dir, stacked]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => layout(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); });

  // match line (§3.17): draws by stroke-dashoffset 280 ms; the end socket pops
  useLayoutEffect(() => {
    if (!wrap.current) return;
    for (const l of lines) {
      const key = l.g + '>' + pairs[l.g];
      if (drawn.current.has(key)) continue;
      drawn.current.add(key);
      if (isReduced()) continue;
      wrap.current.querySelectorAll<SVGPathElement>(`path[data-line="${l.g}"]`).forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 300;
        gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: dur.line, ease: ease.out, clearProps: 'strokeDasharray,strokeDashoffset' });
      });
      const end = wrap.current.querySelector(`[data-response="${pairs[l.g]}"] .qs-sock`);
      if (end) gsap.fromTo(end, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(3)', clearProps: 'transform' });
    }
    for (const k of [...drawn.current]) if (!lines.some((l) => l.g + '>' + pairs[l.g] === k)) drawn.current.delete(k);
  }, [lines]); // eslint-disable-line react-hooks/exhaustive-deps

  const connect = (g: string, r: string) => {
    haptic.tap();
    const next = { ...pairs };
    for (const k of Object.keys(next)) if (next[k] === r) delete next[k];
    next[g] = r;
    setPairs(next);
    setSel(null);
    const gt = groups.find((x) => x.id === g), rt = responses.find((x) => x.id === r);
    if (gt && rt) setSay(fmt(tx(S.matchedAria), { g: tx(gt.text), r: tx(rt.text) }));
    revealAboveBar(wrap.current?.querySelector(`[data-group="${g}"]`) ?? null);
  };
  const tapGroup = (g: string) => {
    if (dragStart.current.moved) { dragStart.current.moved = false; return; }
    haptic.tap();
    if (pairs[g]) {
      const next = { ...pairs }; delete next[g]; setPairs(next); setSel(g);
      const gt = groups.find((x) => x.id === g);
      if (gt) setSay(fmt(tx(S.unmatchedAria), { g: tx(gt.text) }));
      return;
    }
    setSel(sel === g ? null : g);
  };
  const tapResponse = (r: string) => { if (sel) connect(sel, r); };
  const gDown = (e: RPE<HTMLButtonElement>, g: string) => {
    if (stacked) return;
    dragFrom.current = g;
    dragStart.current = { x: e.clientX, y: e.clientY, moved: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const gMove = (e: RPE<HTMLButtonElement>) => {
    const g = dragFrom.current;
    if (!g || !wrap.current) return;
    if (Math.hypot(e.clientX - dragStart.current.x, e.clientY - dragStart.current.y) > 10) dragStart.current.moved = true;
    if (!dragStart.current.moved) return;
    const a = sock(e.currentTarget), w = wrap.current.getBoundingClientRect();
    if (a) setRubber(curve(a, { x: e.clientX - w.left, y: e.clientY - w.top }));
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
  const n = Object.keys(pairs).length;
  const all = groups.every((g) => pairs[g.id]);
  const label = confirmLabel ?? tx(S.confirmKind.match) + (all ? '' : ' · ' + fmtNum(lang, n) + '/' + fmtNum(lang, groups.length));
  // Q-02: never a crop from a shared scene. Painted bust if the cast's parts exist, else an initial disc in the class colour.
  const face = (f: CastFace) => (f.src
    ? <span key={f.who} className="qs-face qs-face--bust" title={f.name} style={{ backgroundImage: `url(${f.src})` }} />
    : <span key={f.who} className="qs-face" title={f.name} style={{ backgroundColor: accent }}>{f.initial}</span>);
  const resp = (id: string) => responses.find((r) => r.id === id);
  const groupCard = (g: Option) => (
    <button key={g.id} type="button" data-group={g.id} aria-pressed={sel === g.id}
      aria-label={pairs[g.id] ? fmt(tx(S.pairedWith), { g: tx(g.text), r: tx(resp(pairs[g.id])!.text) }) : undefined}
      className={'qs-card qs-mg' + (sel === g.id ? ' is-sel' : '') + (pairs[g.id] ? ' is-paired' : '') + (flagged.includes(g.id) ? ' is-flagged' : '')}
      onClick={() => tapGroup(g.id)} onPointerDown={(e) => gDown(e, g.id)} onPointerMove={gMove} onPointerUp={gUp}>
      {!!cast[g.id]?.length && <span className="qs-faces" aria-hidden="true">{cast[g.id].map(face)}</span>}
      <span className="qs-mg__tx">{tx(g.text)}</span>
      {stacked
        ? <span className={'qs-mwell' + (pairs[g.id] ? ' is-linked' : '')}>{pairs[g.id] ? <><QIcon name="match" size={14} /> {tx(resp(pairs[g.id])!.text)}</> : tx(S.chooseResponse)}</span>
        : <span className={'qs-sock' + (pairs[g.id] || sel === g.id ? ' is-on' : '')} />}
    </button>
  );
  return (
    <div className={'qs-int qs-int--match' + (stacked ? ' is-stacked' : '')}>
      <div className="qs-mgrid" ref={wrap}>
        {!stacked && (
          <svg className="qs-lines" aria-hidden="true">
            {lines.map((l) => (
              <g key={l.g} className={flagged.includes(l.g) ? 'is-flagged' : ''}>
                <path data-line={l.g} className="qs-line qs-line--glow" d={l.d} />
                <path data-line={l.g} className="qs-line" d={l.d} />
              </g>
            ))}
            {rubber && <path className="qs-line qs-line--rubber" d={rubber} />}
          </svg>
        )}
        <div className="qs-mcol" role="group" aria-label={tx(S.groups)}>{groups.map(groupCard)}</div>
        {!stacked && (
          <div className="qs-mcol" role="group" aria-label={tx(S.responses)}>
            {responses.map((r) => (
              <button key={r.id} type="button" data-response={r.id} aria-pressed={used.has(r.id)}
                className={'qs-card qs-mr' + (used.has(r.id) ? ' is-paired' : '') + (sel ? ' is-target' : '')} onClick={() => tapResponse(r.id)}>
                {chipOf(r.text.en + r.text.ar) && <span className="qs-mr__chip">{chipOf(tx(r.text)) || chipOf(r.text.en)}</span>}
                <span className="qs-mr__tx">{tx(r.text)}</span>
                <span className={'qs-sock' + (used.has(r.id) ? ' is-on' : '')} />
              </button>
            ))}
          </div>
        )}
      </div>
      {stacked && sel && (
        <Picker title={tx(S.chooseResponse)} forKey={sel} onClose={() => setSel(null)}>
          {responses.map((r) => (
            <button key={r.id} type="button" role="option" aria-selected={pairs[sel] === r.id} data-response={r.id}
              className={'qs-card qs-choice' + (used.has(r.id) ? ' is-used' : '')} onClick={() => tapResponse(r.id)}>{tx(r.text)}</button>
          ))}
        </Picker>
      )}
      <p className="qs-sr" aria-live="polite">{say}</p>
      <Confirm disabled={!all} hint={tx(S.unmatch)} label={label} onClick={() => onSubmit({ kind: 'match', pairs })} />
    </div>
  );
}
