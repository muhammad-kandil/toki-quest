/** Campus: six classrooms (one per subject) with progress and achievement, a Continue banner, and the meta doors. */
import { useLocale } from '../../i18n/LocaleContext';
import type { SubjectId } from '../data/types';
import { mission, USING_FIXTURE } from '../content';
import { SUBJECTS, type QuestSave } from '../engine/save';
import { ROOMS, withOutfit } from '../art/manifest';
import { Puppet } from '../anim/Puppet';
import { S, fmt } from '../strings';
import { haptic } from '../../teacher/haptics';

interface Props {
  save: QuestSave;
  onPlay: (id: SubjectId) => void;
  onContinue: () => void;
  go: (s: 'notebook' | 'shop' | 'pass' | 'settings') => void;
  onLang: () => void;
}

export function Campus({ save, onPlay, onContinue, go, onLang }: Props) {
  const { tx } = useLocale();
  const active = save.active ? mission(save.active.mission) : undefined;
  return (
    <main className="qs-campus">
      <header className="qs-top">
        <div className="qs-brand"><b>{tx(S.appName)}</b><span>{tx(S.missionLine)}</span></div>
        <button type="button" className="qs-pill qs-lang" onClick={onLang}>{tx(S.otherLang)}</button>
        <button type="button" className="qs-icon qs-settings" aria-label={tx(S.settings)} onClick={() => go('settings')}><span aria-hidden="true">⚙</span></button>
      </header>
      <p className="qs-lede">{tx(S.campusIntro)}</p>
      <nav className="qs-doors">
        <button type="button" className="qs-door qs-door--pass" onClick={() => go('pass')}><b className="t-num">{save.pass.stage}/12</b><span>{tx(S.termPass)}</span></button>
        <button type="button" className="qs-door qs-door--notes" onClick={() => go('shop')}><b className="t-num">{save.notes}</b><span>{tx(S.notes)}</span></button>
        <button type="button" className="qs-door qs-door--book" onClick={() => go('notebook')}><b className="t-num">{save.notebook.length}</b><span>{tx(S.notebook)}</span></button>
      </nav>
      {active && save.active && (
        <button type="button" className="qs-continue-run" onClick={() => { haptic.decide(); onContinue(); }} data-mission={active.id}>
          <span><small>{tx(S.continueMission)}</small><b>{tx(active.title)}</b></span>
          <em>{tx(S.continueRun)} ›</em>
        </button>
      )}
      <ul className="qs-rooms">
        {SUBJECTS.map((id) => {
          const m = mission(id);
          const p = save.missions[id];
          const room = ROOMS[id];
          return (
            <li key={id} className={'qs-room' + (m ? '' : ' is-locked')} data-room={id} style={{ ['--accent' as string]: room.accent }}>
              <div className="qs-room__art" aria-hidden="true">
                <svg viewBox="-40 -170 80 175"><Puppet id={'c-' + id} look={withOutfit(room.teacher, id === 'math' ? save.equipped.outfit : undefined)} scale={1} /></svg>
              </div>
              <div className="qs-room__body">
                <span className="qs-room__subj">{tx(S.subject[id])}{m && <> · {fmt(tx(S.gradeN), { n: m.grade })}</>}</span>
                <b className="qs-room__title">{m ? tx(m.title) : tx(S.beingWritten)}</b>
                {m && <span className="qs-room__meta">{tx(m.teacher.name)} · {tx(m.topic)}</span>}
                {m && (
                  <span className="qs-room__prog">
                    <span className="qs-bar"><i style={{ width: (p?.best ?? 0) + '%' }} /></span>
                    <small className="t-num">{p?.runs ? fmt(tx(S.bestXp), { n: p.best }) : tx(S.notYet)}</small>
                    {p?.achievement && <span className="qs-ach-mini" title={tx(m.achievement)} data-ach="1">★ {tx(m.achievement)}</span>}
                  </span>
                )}
              </div>
              {m && <button type="button" className="qs-btn qs-btn--primary qs-play" data-play={id} onClick={() => { haptic.decide(); onPlay(id); }}>{p?.runs ? tx(S.playAgain) : tx(S.play)}</button>}
            </li>
          );
        })}
      </ul>
      {USING_FIXTURE && <p className="qs-note">{tx(S.devFixture)}</p>}
    </main>
  );
}
