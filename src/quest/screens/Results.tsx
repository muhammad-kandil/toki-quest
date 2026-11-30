/**
 * Mission complete (STYLE_GUIDE §8, mock 08): the foil card rises over the F12 plate with a
 * medal, the title (Purposeful Launch ≥ 75 XP, else Developing Practice), the XP total counting
 * 0 → N, the four decisions (teal filled = effective +25, ring = recovered), simulated readiness
 * 40 → N, the subject achievement, then Replay (ghost) and Next classroom, plus the Mission 02 teaser.
 */
import { useEffect } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import type { Mission, MissionId } from '../data/types';
import { achievementEarned, titleOf, READINESS_START, type RunState } from '../engine/run';
import { SUBJECTS, type RunGains } from '../engine/save';
import { isAvailable } from '../content';
import { CountUp, Meter, Stamp } from '../anim/Reward';
import { QIcon } from '../ui/icons';
import { S, fmt, fmtNum, pct } from '../strings';
import { haptic } from '../../teacher/haptics';

interface Props { mission: Mission; run: RunState; gains?: RunGains; top: number; onReplay: () => void; onExit: () => void; onNextRoom?: (id: MissionId) => void }

export function Results({ mission: m, run, gains, top, onReplay, onExit, onNextRoom }: Props) {
  const { tx, lang } = useLocale();
  const title = titleOf(run.xp);
  const ach = achievementEarned(run.xp);
  const branch = run.branch ? m.branches.find((b) => b.id === run.branch!.id) : undefined;
  const k = SUBJECTS.indexOf(m.id);
  const nextRoom = [...SUBJECTS.slice(k + 1), ...SUBJECTS.slice(0, k)].find((id) => isAvailable(id));
  useEffect(() => { haptic.success(); }, []);
  return (
    <div className="qs-complete qs-results" data-title={title} data-xp={run.xp} style={{ marginTop: top }}>
      <div className="qs-foil">
        <div className="qs-card qs-complete__card">
          <Stamp className="qs-medal" rot={0} delay={0.5}><span className="qs-medal__in"><QIcon name="launch" size={28} /></span></Stamp>
          <p className="qs-eyebrow">{fmtNum(lang, tx(S.missionDone))} · {tx(S.subject[m.id])}</p>
          <h1 className={'qs-display qs-display--ink is-' + title}>{tx(title === 'purposeful' ? S.purposeful : S.developing)}</h1>
          <p className="qs-total">
            <QIcon name="gstar" size={22} />
            <CountUp value={run.xp} from={0} className="qs-total__n" delay={0.4} />
            <span className="qs-total__of">{fmtNum(lang, fmt(tx(S.xpOf), { n: 100 }))}</span>
          </p>
          <ol className="qs-summary">
            {m.challenges.map((c, i) => {
              const r = run.results[i];
              return (
                <li key={c.id} className={r?.correct ? 'is-good' : 'is-less'} data-ch={c.id}>
                  <span className="qs-summary__mark" aria-hidden="true">{r?.correct && <QIcon name="check" size={15} />}</span>
                  <span className="qs-summary__tx">{tx(c.title)}</span>
                  <span className="qs-summary__xp t-num">{r?.correct ? fmtNum(lang, '+25') : r?.recovered ? <em>{tx(S.recoveredTag)}</em> : fmtNum(lang, 0)}</span>
                </li>
              );
            })}
          </ol>
          <div className="qs-meter">
            <span className="qs-meter__lb">{tx(S.readinessShort)}<small>{tx(S.simulated)}</small></span>
            <Meter value={run.readiness} from={READINESS_START} start={READINESS_START} label={tx(S.readiness)} delay={1.2} />
            <span className="qs-meter__v t-num"><bdi>{fmtNum(lang, READINESS_START)}{lang === 'ar' ? ' ← ' : ' → '}{pct(lang, run.readiness)}</bdi></span>
          </div>
          <div className={'qs-ach' + (ach ? ' is-earned' : '')} data-achievement={ach ? '1' : '0'}>
            <span className="qs-ach__medal" aria-hidden="true"><span><QIcon name={ach ? 'insight' : 'lock'} size={20} /></span></span>
            <span className="qs-ach__tx">
              <span className="qs-eyebrow">{tx(ach ? S.achievementUnlocked : S.achievement)}</span>
              <b>{tx(m.achievement)}</b>
              {!ach && <em>{fmtNum(lang, tx(S.achievementLocked))}</em>}
            </span>
          </div>
          <p className="qs-note">{tx(S.readinessNote)}</p>
          {branch && <p className="qs-note"><b>{tx(S.event)}:</b> {tx(branch.text)}</p>}
          {gains && (gains.notes > 0 || gains.passSteps > 0) && (
            <p className="qs-gains">
              {gains.notes > 0 && <span>{fmtNum(lang, fmt(tx(S.notesEarned), { n: gains.notes }))}</span>}
              {gains.passSteps > 0 && <span>{fmtNum(lang, fmt(tx(S.passSteps), { n: gains.passSteps }))}</span>}
            </p>
          )}
        </div>
      </div>
      <div className="qs-row2">
        <button type="button" className="qs-btn qs-btn--ghost qs-replay" onClick={() => { haptic.tap(); onReplay(); }}><QIcon name="replay" size={17} /><span>{tx(S.replay)}</span></button>
        <button type="button" className="qs-btn qs-nextroom" data-next={nextRoom ?? ''} onClick={() => { haptic.tap(); if (nextRoom && onNextRoom) onNextRoom(nextRoom); else onExit(); }}>
          <span>{tx(S.nextClassroom)}</span><span className="qs-chev"><QIcon name="next" size={17} /></span>
        </button>
      </div>
      <p className="qs-teaser" aria-disabled="true"><span>{fmtNum(lang, tx(S.nextTeaser))}</span><em>{tx(S.comingSoon)}</em></p>
    </div>
  );
}
