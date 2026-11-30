/** Mission results: title stamp, XP count-up, simulated readiness, achievement, per-challenge summary, Replay, Next teaser. */
import { useLocale } from '../../i18n/LocaleContext';
import type { Mission } from '../data/types';
import { achievementEarned, titleOf, type RunState } from '../engine/run';
import type { RunGains } from '../engine/save';
import { CountUp, Meter, Stamp } from '../anim/Reward';
import { S, fmt } from '../strings';
import { haptic } from '../../teacher/haptics';

export function Results({ mission: m, run, gains, onReplay, onExit }: { mission: Mission; run: RunState; gains?: RunGains; onReplay: () => void; onExit: () => void }) {
  const { tx } = useLocale();
  const title = titleOf(run.xp);
  const ach = achievementEarned(run.xp);
  const branch = run.branch ? m.branches.find((b) => b.id === run.branch!.id) : undefined;
  return (
    <div className="qs-panel qs-results" data-title={title} data-xp={run.xp}>
      <p className="qs-eyebrow">{tx(S.missionComplete)} · {tx(S.missionLine)}</p>
      <Stamp className={'qs-title-stamp is-' + title}>{tx(title === 'purposeful' ? S.purposeful : S.developing)}</Stamp>
      <div className="qs-res-stats">
        <div className="qs-stat"><b><CountUp value={run.xp} /></b><span>{tx(S.xp)} / 100</span></div>
        <div className="qs-stat qs-stat--meter">
          <span>{tx(S.readiness)}</span>
          <Meter value={run.readiness} label={tx(S.readiness)} />
          <b className="t-num"><bdi>{run.readiness}%</bdi></b>
        </div>
      </div>
      <p className="qs-note">{tx(S.readinessNote)}</p>
      <div className={'qs-ach' + (ach ? ' is-earned' : '')} data-achievement={ach ? '1' : '0'}>
        {ach ? <Stamp className="qs-badge"><span aria-hidden="true">★</span></Stamp> : <span className="qs-badge is-locked" aria-hidden="true">☆</span>}
        <span><small>{tx(S.achievement)}</small><b>{tx(m.achievement)}</b>{!ach && <em>{tx(S.achievementLocked)}</em>}</span>
      </div>
      <h3 className="qs-h3">{tx(S.summary)}</h3>
      <ol className="qs-summary">
        {m.challenges.map((c, i) => {
          const r = run.results[i];
          return (
            <li key={c.id} className={r?.correct ? 'is-good' : 'is-less'} data-ch={c.id}>
              <span className="qs-summary__n">{i + 1}</span>
              <span className="qs-summary__txt">
                <b>{tx(c.title)}</b>
                <small>{tx(r?.correct ? c.effective : c.lessEffective)}</small>
              </span>
              <span className="qs-summary__xp t-num">{r?.correct ? '+25' : '0'}{r && !r.correct && r.recovered && <em>{tx(S.recoveredTag)}</em>}</span>
            </li>
          );
        })}
      </ol>
      {branch && <p className="qs-branchnote"><b>{tx(S.event)}:</b> {tx(branch.text)}</p>}
      {gains && (gains.notes > 0 || gains.passSteps > 0) && (
        <p className="qs-gains">
          {gains.notes > 0 && <span>{fmt(tx(S.notesEarned), { n: gains.notes })}</span>}
          {gains.passSteps > 0 && <span>{fmt(tx(S.passSteps), { n: gains.passSteps })}</span>}
        </p>
      )}
      <div className="qs-row qs-row--end">
        <button type="button" className="qs-btn qs-btn--ghost qs-replay" onClick={() => { haptic.tap(); onReplay(); }}>{tx(S.replay)}</button>
        <button type="button" className="qs-btn qs-btn--primary qs-tocampus" onClick={() => { haptic.tap(); onExit(); }}>{tx(S.backToCampus)}</button>
      </div>
      <div className="qs-teaser" aria-disabled="true"><span>{tx(S.nextTeaser)}</span><em>{tx(S.comingSoon)}</em></div>
    </div>
  );
}
