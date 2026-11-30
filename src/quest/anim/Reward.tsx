/**
 * Reward motion (MOTION_SPEC §3.13–3.15): XP count-up (800 ms power2.out, tabular,
 * Arabic-Indic digits in AR), readiness fill (900 ms, 200 ms after the XP, with a
 * leading-edge highlight), the foil +25 stamp (spring in, sheen sweep, 4 motes).
 * Reduced motion: final values at once, the stamp appears in place.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { dur, ease, isReduced } from '../motion';
import { fmtNum } from '../strings';
import { useLocale } from '../../i18n/LocaleContext';

export function CountUp({ value, from, className = '', prefix = '', delay = 0, onDone }: { value: number; from?: number; className?: string; prefix?: string; delay?: number; onDone?: () => void }) {
  const { lang } = useLocale();
  const start = useRef(from ?? value);
  const [shown, setShown] = useState(start.current);
  useEffect(() => {
    if (isReduced() || start.current === value) { setShown(value); start.current = value; return; }
    const o = { v: start.current };
    const tw = gsap.to(o, { v: value, duration: dur.count, delay, ease: 'power2.out', onUpdate: () => setShown(Math.round(o.v)), onComplete: () => { start.current = value; onDone?.(); } });
    return () => { tw.kill(); start.current = value; };
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span className={'t-num ' + className} data-value={value}><bdi>{prefix && fmtNum(lang, prefix)}{fmtNum(lang, shown)}</bdi></span>;
}

/** Readiness bar. `start` draws the 40% start marker (result card); the "Simulated" label is the caller's and never animates. */
export function Meter({ value, from, label, start, delay = 0.2, className = '' }: { value: number; from?: number; label: string; start?: number; delay?: number; className?: string }) {
  const { dir } = useLocale();
  const fill = useRef<HTMLElement>(null);
  const first = useRef(from ?? value);
  useEffect(() => {
    const el = fill.current;
    if (!el) return;
    if (isReduced()) { el.style.width = value + '%'; return; }
    el.style.width = first.current + '%';
    const tw = gsap.to(el, { width: value + '%', duration: dur.fill, delay, ease: ease.io });
    first.current = value;
    return () => { tw.kill(); };
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className={'qs-bar ' + className} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
      <b ref={fill} style={{ width: first.current + '%' }} />
      {start !== undefined && <i style={{ [dir === 'rtl' ? 'right' : 'left']: start + '%' }} className="qs-bar__start" data-at={start} />}
    </span>
  );
}

/** Foil reward stamp: scale 1.6 / −14° → 1 / −6° (spring 360 ms), sheen sweep 700 ms, 4 motes. */
export function Stamp({ children, className = '', delay = 0.3, rot = -6 }: { children: ReactNode; className?: string; delay?: number; rot?: number }) {
  const { dir } = useLocale();
  const r = dir === 'rtl' ? -rot : rot;
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = el.current;
    if (!e || isReduced()) return;
    const tl = gsap.timeline({ delay });
    tl.fromTo(e, { scale: 1.6, rotation: r * 2.3, opacity: 0 }, { scale: 1, rotation: r, opacity: 1, duration: dur.stamp, ease: ease.spring })
      .fromTo(e.querySelector('.qs-sheen'), { backgroundPosition: '-120% 0' }, { backgroundPosition: '220% 0', duration: dur.sheen, ease: 'power1.inOut' }, '<0.1')
      .fromTo(e.querySelectorAll('.qs-mote'), { scale: 0, opacity: 1, x: 0, y: 0 }, { scale: 1, opacity: 0, x: (i: number) => [-34, 34, -26, 30][i], y: (i: number) => [-26, -30, 30, 26][i], duration: 0.6, ease: 'power2.out' }, '<');
    return () => { tl.kill(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={el} className={'qs-stamp ' + className} style={{ transform: `rotate(${r}deg)` }}>
      {children}
      <span className="qs-sheen" aria-hidden="true" />
      {[0, 1, 2, 3].map((i) => <span key={i} className="qs-mote" aria-hidden="true" />)}
    </div>
  );
}
