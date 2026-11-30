/** Reward motion: XP count-up, simulated readiness fill, badge stamp (reduced motion: final values at once). */
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ease, isReduced, T } from './motion';

export function CountUp({ value, className = '', prefix = '' }: { value: number; className?: string; prefix?: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (isReduced() || from.current === value) { setShown(value); from.current = value; return; }
    const o = { v: from.current };
    const tw = gsap.to(o, { v: value, duration: T.countUp, ease: 'power2.out', onUpdate: () => setShown(Math.round(o.v)), onComplete: () => { from.current = value; } });
    return () => { tw.kill(); from.current = value; };
  }, [value]);
  return <span className={'t-num ' + className} data-value={value}><bdi>{prefix}{shown}</bdi></span>;
}

/** The readiness meter: always labelled as simulated by the caller. */
export function Meter({ value, label }: { value: number; label: string }) {
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = fill.current;
    if (!el) return;
    if (isReduced()) { el.style.width = value + '%'; return; }
    gsap.to(el, { width: value + '%', duration: T.countUp, ease: ease.ui });
  }, [value]);
  return (
    <span className="qs-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
      <span className="qs-meter__fill" ref={fill} />
    </span>
  );
}

export function Stamp({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current || isReduced()) return;
    gsap.fromTo(el.current, { scale: 2.4, opacity: 0, rotation: -14 }, { scale: 1, opacity: 1, rotation: -4, duration: T.stamp, ease: 'back.out(2.2)', delay: 0.3 });
  }, []);
  return <div ref={el} className={'qs-stamp ' + className}>{children}</div>;
}
