/**
 * Campus (STYLE_GUIDE §8, mock 01): the painted campus map full-bleed, a glass top bar
 * (brand, XP, language, settings), six light-glass door signs (subject medallion, teacher,
 * grade, status: new / Continue · n of 4 / Purposeful Launch / Developing Practice, the
 * subject achievement), and a sheet: the Launch title, a Continue card for a saved run, the
 * primary "Enter <teacher>'s classroom", and the Term Pass / thank-you notes / notebook doors.
 */
import { useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import type { MissionId } from '../data/types';
import { mission } from '../content';
import { SUBJECTS, type QuestSave } from '../engine/save';
import { ROOMS, campusPlate } from '../art/manifest';
import { slotStart } from '../engine/run';
import { QIcon } from '../ui/icons';
import { S, fmt, fmtNum } from '../strings';
import { haptic } from '../../teacher/haptics';

interface Props {
  save: QuestSave;
  onPlay: (id: MissionId) => void;
  onContinue: () => void;
  go: (s: 'notebook' | 'shop' | 'pass' | 'settings') => void;
  onLang: () => void;
}

const QA = (() => { try { return new URLSearchParams(window.location.search).get('qa') === '1'; } catch { return false; } })();

export function Campus({ save, onPlay, onContinue, go, onLang }: Props) {
  const { tx, lang } = useLocale();
  const active = save.active && save.active.step.t !== 'results' ? save.active : undefined;
  const activeM = active ? mission(active.mission) : undefined;
  const firstNew = SUBJECTS.find((id) => mission(id) && !save.missions[id]?.runs);
  // Only Maths has its painted class so far: the other rooms stay "Coming soon" everywhere until their art lands.
  const PREVIEW_ONLY: MissionId | null = 'math';
  const [pick, setPickState] = useState<MissionId>(PREVIEW_ONLY ?? active?.mission ?? firstNew ?? 'math');
  const [armed, setArmed] = useState<MissionId | null>(null);
  const setPick = (id: MissionId) => { setPickState(id); setArmed(null); };
  const pm = mission(pick);
  const plate = campusPlate();
  const totalXp = SUBJECTS.reduce((n, id) => n + (save.missions[id]?.best ?? 0), 0);
  const doneN = active ? active.results.filter(Boolean).length : 0;
  const activeMinute = active && activeM ? (active.step.t === 'intro' ? 0 : slotStart(activeM.challenges[Math.min(3, doneN)].slot)) : 0;

  return (
    <main className="qs-campus">
      <div className="qs-campus__plate" aria-hidden="true">
        <img src={plate.src} alt="" style={{ objectPosition: `${plate.x}% ${plate.y}%` }} />
        <div className="qs-tint" /><div className="qs-scrim" />
      </div>
      {QA && <span className="qs-standin">{tx(S.standIn)} · map</span>}
      <header className="qs-topbar glass">
        <span className="qs-topbar__logo" aria-hidden="true"><QIcon name="classroom" size={20} /></span>
        <span className="qs-topbar__brand"><b>{tx(S.appName)}</b><small>{fmtNum(lang, tx(S.missionLine).split(/ – /)[0])} · {tx(S.launch)}</small></span>
        <span className="qs-hud__xp t-num"><QIcon name="gstar" size={18} /><bdi>{fmtNum(lang, totalXp)}</bdi></span>
        <button type="button" className="qs-iconbtn qs-lang" onClick={onLang} aria-label={tx(S.language)}>{lang === 'ar' ? 'EN' : 'ع'}</button>
        <button type="button" className="qs-iconbtn qs-settings" aria-label={tx(S.settings)} onClick={() => go('settings')}><QIcon name="settings" size={20} /></button>
      </header>
      <ul className="qs-doorsigns">
        {SUBJECTS.map((id, i) => {
          const m = mission(id);
          const p = save.missions[id];
          const room = ROOMS[id];
          const going = active?.mission === id;
          const soon = !!PREVIEW_ONLY && id !== PREVIEW_ONLY;
          const status = soon ? 'new' : going ? 'go' : p?.runs ? (p.title === 'purposeful' ? 'done' : 'dev') : 'new';
          const statusText = soon ? (lang === 'ar' ? 'قريبًا' : 'Coming soon') : going ? fmt(tx(S.continueOf), { n: Math.min(4, doneN + 1) }) : status === 'done' ? tx(S.purposeful) : status === 'dev' ? tx(S.developing) : tx(S.statusNew);
          return (
            <li key={id} className={'qs-doorsign-li' + (i % 2 ? ' is-odd' : '')}>
              <button type="button" className={'qs-doorsign glass-l is-' + status + (pick === id ? ' is-picked' : '')} data-room={id} aria-pressed={pick === id} disabled={!m || soon}
                style={{ ['--accent' as string]: room.accent, ...(soon ? { opacity: 0.45 } : {}) }} onClick={() => { haptic.tap(); setPick(id); }}>
                <span className="qs-doorsign__head">
                  <span className="qs-medallion" aria-hidden="true"><QIcon name={room.icon} size={17} /></span>
                  <span className="qs-doorsign__id">
                    <b>{tx(S.subject[id])}</b>
                    <small>{m ? tx(m.teacher.name) : tx(S.beingWritten)}{m && <> · {fmtNum(lang, fmt(tx(S.gradeShort), { n: m.grade }))}</>}</small>
                  </span>
                </span>
                <span className={'qs-doorsign__st is-' + status}>{status === 'done' && <QIcon name="good" size={15} />}{fmtNum(lang, statusText)}</span>
                {p?.achievement && m && <span className="qs-doorsign__ach" data-ach="1" title={tx(m.achievement)}><QIcon name="insight" size={13} /> {tx(m.achievement)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <section className="qs-sheet qs-campus__sheet">
        <div className="qs-grab" aria-hidden="true" />
        <p className="qs-eyebrow">{fmtNum(lang, tx(S.missionLine))} · {tx(S.launch)}</p>
        <h1 className="qs-h1">{tx(S.campusTitle)}</h1>
        <p className="qs-campus__sub">{fmtNum(lang, tx(S.campusSub))}</p>
        {active && activeM && (
          <button type="button" className="qs-card qs-continue-run" onClick={() => { haptic.decide(); onContinue(); }} data-mission={activeM.id}>
            <span className="qs-medallion qs-medallion--lg" style={{ ['--accent' as string]: ROOMS[activeM.id].accent }} aria-hidden="true"><QIcon name={ROOMS[activeM.id].icon} size={20} /></span>
            <span className="qs-continue-run__tx">
              <b>{tx(S.continueRun)} · {tx(S.subject[activeM.id])}</b>
              <span className="qs-pips qs-pips--ink">
                {activeM.challenges.map((c, i) => { const r = active.results[i]; return <span key={c.id} className={'qs-pip' + (r ? (r.correct ? ' is-done' : ' is-ring') : i === doneN ? ' is-now' : '')} />; })}
                <small>{fmtNum(lang, fmt(tx(S.minuteOf), { m: activeMinute }))}</small>
              </span>
            </span>
          </button>
        )}
        {pm && (
          <div className="qs-confirm-bar">
            {/* QA M-2: the saved run's room continues it; starting another room over a saved run asks first */}
            {active && activeM && pick === active.mission ? (
              <button type="button" className="qs-btn qs-btn--block qs-enter" data-continue={pick} onClick={() => { haptic.decide(); onContinue(); }}>
                <span>{tx(S.continueRun)} · {tx(S.subject[pick])}</span><span className="qs-chev"><QIcon name="next" size={17} /></span>
              </button>
            ) : (
              <>
                {armed === pick && active && activeM && <p className="qs-replace" role="status">{fmt(tx(S.replaceRun), { s: tx(S.subject[activeM.id]) })}</p>}
                <button type="button" className={'qs-btn qs-btn--block qs-enter' + (armed === pick ? ' is-armed' : '')} data-play={pick} onClick={() => {
                  if (active && armed !== pick) { haptic.tap(); setArmed(pick); return; }
                  haptic.decide(); onPlay(pick);
                }}>
                  <span>{armed === pick ? tx(S.startNewRun) : fmt(tx(S.enterRoom), { t: tx(pm.teacher.name) })}</span><span className="qs-chev"><QIcon name="next" size={17} /></span>
                </button>
              </>
            )}
          </div>
        )}
        <nav className="qs-doors">
          <button type="button" className="qs-door qs-door--pass" onClick={() => go('pass')}><QIcon name="pass" size={20} /><b className="t-num">{fmtNum(lang, save.pass.stage)}/{fmtNum(lang, 12)}</b><span>{tx(S.termPass)}</span></button>
          <button type="button" className="qs-door qs-door--notes" onClick={() => go('shop')}><QIcon name="note" size={20} /><b className="t-num">{fmtNum(lang, save.notes)}</b><span>{tx(S.notes)}</span></button>
          <button type="button" className="qs-door qs-door--book" onClick={() => go('notebook')}><QIcon name="notebook" size={20} /><b className="t-num">{fmtNum(lang, save.notebook.length)}</b><span>{tx(S.notebook)}</span></button>
        </nav>
      </section>
    </main>
  );
}
