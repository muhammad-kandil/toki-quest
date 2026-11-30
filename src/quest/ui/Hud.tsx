/**
 * Glass HUD (STYLE_GUIDE §5): back · pips + "Challenge n/4" + the 0–10 class-time arc
 * (ticks at 2/5/7/10, a clock glyph that glides 900 ms after each consequence; story
 * time, never a countdown) · gold-star XP (count-up, the star pops once) · readiness
 * pill with the always-visible "Simulated" label (tap: what it means). RTL mirrors.
 */
import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useLocale } from '../../i18n/LocaleContext';
import { CountUp } from '../anim/Reward';
import { QIcon } from './icons';
import { S, fmt, fmtNum, pct } from '../strings';
import { isReduced } from '../motion';

export type Pip = 'done' | 'ring' | 'now' | '';

interface Props { pips: Pip[]; n: number; minute: number; xp: number; readiness: number; dim?: boolean; onBack: () => void; backLabel: string }

export function Hud({ pips, n, minute, xp, readiness, dim, onBack, backLabel }: Props) {
  const { tx, lang, dir } = useLocale();
  const star = useRef<SVGSVGElement | null>(null);
  const [about, setAbout] = useState(false);
  const side = dir === 'rtl' ? 'right' : 'left';
  const pop = () => { if (star.current && !isReduced()) gsap.fromTo(star.current, { scale: 1 }, { scale: 1.25, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: '50% 50%' }); };
  return (
    <header className={'qs-hud glass' + (dim ? ' is-dim' : '')}>
      <button type="button" className="qs-hud__back qs-leave" aria-label={backLabel} onClick={onBack}><QIcon name="back" /></button>
      <div className="qs-hud__mid">
        <div className="qs-pips" aria-label={fmt(tx(S.challengeShort), { n, of: 4 })}>
          {pips.map((p, i) => <span key={i} className={'qs-pip' + (p ? ' is-' + p : '')} />)}
          {/* under 390 px (LTR) only the number shows: "2/4" */}
          <span className="qs-pips__lab"><span className="qs-pips__word">{tx(S.challengeN).replace(/\s*\{n\}\s*/, '')} </span>{fmtNum(lang, n + '/' + 4)}</span>
        </div>
        <div className="qs-arc" title={tx(S.storyClock)} data-minute={minute}>
          <span className="qs-arc__track" />
          <span className="qs-arc__fill" style={{ width: minute * 10 + '%' }} />
          {[2, 5, 7, 10].map((m) => <span key={m} className="qs-arc__tick" style={{ [side]: m * 10 + '%' }} />)}
          <span className="qs-arc__clk" style={{ [side]: minute * 10 + '%' }}><QIcon name="clock" size={12} /></span>
        </div>
      </div>
      <div className="qs-hud__xp" aria-label={tx(S.xp)}>
        <span ref={(e) => { star.current = e?.querySelector('svg') ?? null; }} className="qs-star"><QIcon name="gstar" size={18} /></span>
        <CountUp value={xp} onDone={pop} />
      </div>
      <button type="button" className="qs-hud__ready" aria-expanded={about} aria-label={fmt(tx(S.readinessAria), { v: pct(lang, readiness) })} onClick={() => setAbout(!about)}>
        <span className="qs-hud__pct t-num">{pct(lang, readiness)}</span>
        <span className="qs-hbar"><b style={{ width: readiness + '%' }} /></span>
        <span className="qs-sim">{tx(S.simulated)}</span>
      </button>
      {about && <p className="qs-about glass-l" role="status" onClick={() => setAbout(false)}>{fmtNum(lang, tx(S.readinessAbout))}</p>}
    </header>
  );
}
