/**
 * One mission run: intro cinematic → C1 MCQ → C2 order → C3 drop-downs → C4 match → results.
 * "Show, then ask": each challenge opens on an animated classroom beat, then the
 * question; an effective decision brightens the room, a less effective one dims it,
 * a student voices the confusion and a playable recovery follows (no XP). At most
 * one seeded classroom moment (branch event) plays between C2 and C4.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import type { BranchEvent, Challenge, Mission } from '../data/types';
import {
  advance, branchOptions, chooseBranch, chooseRecovery, choiceOptions, hintLevel, recoveryOf, slotEnd, slotStart, submit, submitRecovery, viewOf, type Answer, type RunState,
} from '../engine/run';
import { Stage, type Bubble, type Cue, type Evidence, type Light, type Shot } from '../anim/Stage';
import { ROOMS, withOutfit } from '../art/manifest';
import { CountUp, Meter } from '../anim/Reward';
import { Dropdown, Match, Mcq, Order } from '../ui/Interactions';
import { haptic } from '../../teacher/haptics';
import { S, fmt } from '../strings';
import { wait } from '../anim/motion';
import { Results } from './Results';
import type { QuestSave, RunGains } from '../engine/save';

type Sub = 'show' | 'ask' | 'consequence' | 'scene' | 'task' | 'done' | 'choice' | 'feedback';

interface Props {
  mission: Mission;
  run: RunState;
  save: QuestSave;
  onRun: (r: RunState) => void;
  onFinish: (r: RunState) => RunGains | undefined;
  onExit: () => void;
  onReplay: () => void;
  onPowerup: (id: string) => boolean;
}

const KIND_SHOT: Record<Challenge['kind'], Shot> = { mcq: 'teacher', order: 'board', dropdown: 'students', match: 'group' };

export function MissionScreen({ mission: m, run, save, onRun, onFinish, onExit, onReplay, onPowerup }: Props) {
  const { tx } = useLocale();
  const room = ROOMS[m.id];
  const teacherLook = withOutfit(room.teacher, save.equipped.outfit);
  const step = run.step;
  const initialSub = (): Sub => {
    if (step.t === 'challenge') return run.results[step.i] ? 'consequence' : 'show';
    if (step.t === 'recovery') return run.results[step.i]?.recovered ? 'done' : 'scene';
    if (step.t === 'branch') return run.branch?.done ? 'feedback' : 'scene';
    return 'show';
  };
  const [sub, setSub] = useState<Sub>(initialSub);
  const [beat, setBeat] = useState(0);
  const [shot, setShot] = useState<Shot>('wide');
  const [light, setLight] = useState<Light>('neutral');
  const [cue, setCue] = useState<Cue | undefined>();
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [leave, setLeave] = useState(false);
  const [gains, setGains] = useState<RunGains | undefined>();
  const finished = useRef(false);
  const cueN = useRef(0);
  const play = (steps: Cue['steps']) => setCue({ key: String(++cueN.current), steps });

  const ch = step.t === 'challenge' || step.t === 'recovery' ? m.challenges[step.i] : undefined;
  const view = useMemo(() => (ch ? viewOf(run, ch) : undefined), [ch, run.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const branch: BranchEvent | undefined = run.branch ? m.branches.find((b) => b.id === run.branch!.id) : undefined;

  // story clock (minutes into the Launch)
  const minute = step.t === 'intro' ? 0 : step.t === 'results' ? 10 : ch ? (sub === 'consequence' || step.t === 'recovery' ? slotEnd(ch.slot) : slotStart(ch.slot)) : slotEnd(m.challenges[run.branch?.after ?? 1].slot);

  /* ---------- choreography per step ---------- */
  useEffect(() => {
    setBubbles([]); setEvidence([]); setWrong([]); setTries(0); setPinned(false); setRecFeedback(null); setLockedOpts([]);
    if (step.t === 'intro') { setShot('wide'); setLight('neutral'); setBeat(0); return; }
    if (step.t === 'challenge') {
      setSub(initialSub());
      setLight('neutral');
      setShot(KIND_SHOT[m.challenges[step.i].kind]);
      showBeat(m.challenges[step.i]);
    }
    if (step.t === 'recovery') {
      const c = m.challenges[step.i];
      setSub(initialSub()); setLight('dim'); setShot('students'); setBeat(0);
      setBubbles([{ who: run.variant === 'B' && c.kind === 'dropdown' ? 's3' : 's1', text: tx(recoveryOf(run, c).scene[0]), tone: 'doubt' }]);
      play([{ who: 's1', action: 'confused' }, { who: 'teacher', action: 'think', delay: 0.4 }]);
    }
    if (step.t === 'branch' && branch) {
      setSub(initialSub()); setLight('neutral'); setShot('close'); setBeat(0);
      setBubbles([{ who: 's0', text: tx(branch.scene[0] ?? branch.text), tone: 'idea' }]);
      play([{ who: 's0', action: 'handRaise' }, { who: 'teacher', action: 'headTurn', delay: 0.3 }]);
    }
    if (step.t === 'results') { setShot('hero'); setLight(run.xp >= 75 ? 'warm' : 'neutral'); play([{ who: 'teacher', action: 'brighten' }, { who: 'students', action: 'nod', delay: 0.4 }]); }
  }, [step.t, (step as { i?: number }).i]); // eslint-disable-line react-hooks/exhaustive-deps

  /** "Show, then ask": a short classroom beat before each question. */
  function showBeat(c: Challenge) {
    if (run.results[(step as { i: number }).i]) return;
    switch (c.kind) {
      case 'mcq': play([{ who: 'teacher', action: 'point' }, { who: 'students', action: 'headTurn', delay: 0.5 }]); break;
      case 'order': play([{ who: 'teacher', action: 'point' }, { who: 'students', action: 'think', delay: 0.6 }]); break;
      case 'dropdown':
        play([{ who: 's1', action: 'handRaise' }, { who: 's3', action: 'confused', delay: 0.5 }, { who: 'teacher', action: 'headTurn', delay: 0.8 }]);
        // the evidence on screen follows this run's C3 variant: A = a content misconception, B = right but unexplained
        setBubbles([{ who: run.variant === 'B' ? 's3' : 's1', text: tx(c.prompt), tone: 'doubt' }]);
        if (room.board === 'equation') setEvidence(run.variant === 'B' ? [{ who: 's3', text: 'x = 7', mark: '?' }] : [{ who: 's1', text: 'x = 17', mark: 'x' }]);
        break;
      case 'match': play([{ who: 'students', action: 'handRaise' }, { who: 'teacher', action: 'nod', delay: 0.6 }]); break;
    }
    void wait(2.6).then(() => setSub((s) => (s === 'show' ? 'ask' : s)));
  }

  const commit = (a: Answer) => {
    if (step.t !== 'challenge') return;
    const r = submit(run, m, a);
    setLastCorrect(r.correct);
    onRun(r.run);
    setSub('consequence');
    setBubbles([]); setEvidence([]);
    if (r.correct) {
      haptic.success();
      setLight('warm'); setShot('students');
      play([{ who: 'students', action: 'brighten' }, { who: 'students', action: 'nod', delay: 0.5 }, { who: 'teacher', action: 'nod', delay: 0.3 }]);
    } else {
      setLight('dim'); setShot('students');
      play([{ who: 's1', action: 'confused' }, { who: 'students', action: 'think', delay: 0.3 }]);
      setBubbles([{ who: 's1', text: tx(recoveryOf(run, m.challenges[step.i]).scene[0]), tone: 'doubt' }]);
    }
  };

  const [recFeedback, setRecFeedback] = useState<{ text: string; effective: boolean } | null>(null);
  const [lockedOpts, setLockedOpts] = useState<string[]>([]);
  const recoveryDone = () => {
    haptic.success();
    setSub('done'); setLight('warm'); setBubbles([]);
    play([{ who: 's1', action: 'rest' }, { who: 'students', action: 'brighten', delay: 0.2 }, { who: 'teacher', action: 'nod' }]);
  };
  const pickRecovery = (id: string) => {
    haptic.decide();
    const r = chooseRecovery(run, m, id);
    onRun(r.run);
    setTries((n) => n + 1);
    setRecFeedback(r.feedback ? { text: tx(r.feedback), effective: r.effective } : null);
    if (r.effective) recoveryDone(); else { setLockedOpts((l) => [...l, id]); play([{ who: 's1', action: 'confused' }]); }
  };
  const commitRecovery = (a: Answer) => {
    const r = submitRecovery(run, m, a);
    onRun(r.run);
    setTries((n) => n + 1);
    if (r.correct) recoveryDone();
    else {
      setWrong(r.wrong);
      play([{ who: 's1', action: 'confused' }]);
    }
  };

  const next = () => {
    haptic.tap();
    setLastCorrect(null);
    play([{ who: 'students', action: 'rest' }, { who: 'teacher', action: 'rest' }]);
    onRun(advance(run, m));
  };

  // results: record the run once
  useEffect(() => {
    if (step.t === 'results' && !finished.current) { finished.current = true; setGains(onFinish(run)); }
  }, [step.t]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- board content ---------- */
  const board = (() => {
    if (step.t === 'intro' || !ch) {
      if (room.board === 'equation') return <span className="qs-eq">x + 5 = 12</span>;
      return <span className="qs-board__title">{tx(m.topic)}</span>;
    }
    if (room.board === 'equation' && ch.kind !== 'mcq') return <span className="qs-eq">x + 5 = 12</span>;
    if (ch.kind === 'mcq') return <span className="qs-board__title"><small>{tx(S.subject[m.id])}</small>{tx(m.topic)}</span>;
    if (m.stimulus) return <span className="qs-board__text">{tx(m.stimulus)}</span>;
    return <span className="qs-board__title">{tx(ch.title)}</span>;
  })();

  /* ---------- panel ---------- */
  let panel: React.ReactNode = null;
  if (step.t === 'intro') {
    const beats = [...m.intro, ...(m.stimulus ? [m.stimulus] : [])];
    const last = beat >= beats.length - 1;
    panel = (
      <div className="qs-panel qs-panel--intro" data-beat={beat}>
        <p className="qs-eyebrow">{tx(S.missionLine)} · {tx(S.subject[m.id])} · {fmt(tx(S.gradeN), { n: m.grade })}</p>
        <h1 className="qs-h1">{tx(m.title)}</h1>
        <p className="qs-topic">{tx(m.topic)}</p>
        <p className={'qs-caption' + (m.stimulus && beat === beats.length - 1 ? ' qs-caption--stimulus' : '')} key={beat}>{tx(beats[beat])}<Draft l={beats[beat]} /></p>
        <div className="qs-row">
          {!last && <button type="button" className="qs-btn qs-btn--ghost" onClick={() => { haptic.tap(); setBeat(beats.length - 1); }}>{tx(S.skip)}</button>}
          {!last
            ? <button type="button" className="qs-btn qs-btn--primary qs-next" onClick={() => { haptic.tap(); setBeat(beat + 1); if (beat === 0) setShot('board'); }}>{tx(S.next)}</button>
            : <button type="button" className="qs-btn qs-btn--primary qs-start" onClick={() => { haptic.decide(); onRun(advance(run, m)); }}>{tx(S.start)}</button>}
        </div>
      </div>
    );
  } else if (step.t === 'challenge' && ch && view) {
    const res = run.results[step.i];
    panel = (
      <div className="qs-panel" data-kind={ch.kind}>
        <p className="qs-eyebrow">{fmt(tx(S.challengeOf), { n: step.i + 1 })} · <bdi>{ch.slot.replace('-', '–')}</bdi> min</p>
        <h2 className="qs-h2">{tx(ch.title)}</h2>
        {ch.evidence && <p className="qs-evidence" data-evidence="1"><b>{tx(S.stimulus)}:</b> {tx(ch.evidence)}</p>}
        <p className="qs-prompt">{tx(ch.prompt)}</p>
        {sub === 'show' && <button type="button" className="qs-btn qs-btn--ghost qs-skipbeat" onClick={() => setSub('ask')}>{tx(S.next)}</button>}
        {sub === 'ask' && (
          <>
            <PowerRow save={save} onUse={(id) => { if (!onPowerup(id)) return; if (id === 'pu-replay') { setSub('show'); showBeat(ch); } else setPinned(true); }} />
            {pinned && (m.stimulus || m.intro[0]) && <p className="qs-pin"><b>{tx(S.evidence)}:</b> {tx(m.stimulus ?? m.intro[0])}</p>}
            <Interaction c={ch} view={view} onSubmit={commit} />
          </>
        )}
        {sub === 'consequence' && res && (
          <div className={'qs-consequence ' + (res.correct ? 'is-good' : 'is-less')} data-correct={res.correct ? '1' : '0'}>
            <p className="qs-eyebrow">{tx(res.correct ? S.effective : S.lessEffective)}</p>
            <p className="qs-feedback">{tx(res.correct ? ch.effective : ch.lessEffective)}</p>
            {res.correct && lastCorrect !== null && <p className="qs-gain"><CountUp value={25} prefix="+" /> {tx(S.xp)}</p>}
            <button type="button" className="qs-btn qs-btn--primary qs-continue" onClick={next}>{tx(S.continue)}</button>
          </div>
        )}
      </div>
    );
  } else if (step.t === 'recovery' && ch && view) {
    const rec = recoveryOf(run, ch);
    const scene = rec.scene;
    const level = hintLevel(tries);
    const choose = rec.task === 'choose' && rec.choice;
    panel = (
      <div className="qs-panel qs-panel--recovery" data-kind={ch.kind} data-sub={sub} data-task={choose ? 'choose' : 'reattempt'} data-variant={ch.recovery.variants ? run.variant ?? '' : ''}>
        <p className="qs-eyebrow">{tx(S.recovery)} · {tx(ch.title)} <span className="qs-chip">{tx(S.noXpRecovery)}</span></p>
        {sub === 'scene' && (
          <>
            <p className="qs-caption" key={beat}>{tx(scene[Math.min(beat, scene.length - 1)])}<Draft l={scene[Math.min(beat, scene.length - 1)]} /></p>
            <button type="button" className="qs-btn qs-btn--primary qs-next" onClick={() => {
              haptic.tap();
              if (beat + 1 < scene.length) { setBeat(beat + 1); setBubbles([]); play([{ who: 'teacher', action: 'point' }]); } else { setSub('task'); setShot(choose ? 'teacher' : KIND_SHOT[ch.kind]); setLight('neutral'); }
            }}>{tx(S.next)}</button>
          </>
        )}
        {sub === 'task' && (
          <>
            {/* progressive help: a nudge after the first miss, the spelled-out hint only after the second */}
            {level === 'nudge' && <p className="qs-nudge" role="status" data-hint="nudge">{recFeedback && !recFeedback.effective ? recFeedback.text : tx(S.notYetRight)}</p>}
            {level === 'full' && (
              <>
                {recFeedback && !recFeedback.effective && <p className="qs-nudge" role="status">{recFeedback.text}</p>}
                {rec.hint && <p className="qs-hint" data-hint="full"><b>{tx(S.hint)}:</b> {tx(rec.hint)}</p>}
              </>
            )}
            {choose && rec.choice ? (
              <>
                <p className="qs-prompt">{tx(rec.choice.prompt)}<Draft l={rec.choice.prompt} /></p>
                <div className="qs-opts qs-int--recovery" role="radiogroup">
                  {choiceOptions(run, rec.choice, `${ch.id}:recovery:${run.variant ?? ''}`).map((o) => (
                    <button key={o.id} type="button" role="radio" aria-checked={false} className={'qs-opt' + (lockedOpts.includes(o.id) ? ' is-flagged' : '')} data-opt={o.id}
                      disabled={lockedOpts.includes(o.id)} onClick={() => pickRecovery(o.id)}><span className="qs-opt__txt">{tx(o.text)}</span></button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="qs-prompt">{tx(S.recoveryTry)}</p>
                <Interaction key={tries} c={ch} view={view} flagged={wrong} onSubmit={commitRecovery} />
              </>
            )}
            {tries >= 2 && <button type="button" className="qs-link qs-moveon" onClick={next}>{tx(S.moveOn)}</button>}
          </>
        )}
        {sub === 'done' && (
          <div className="qs-consequence is-good" data-recovered="1">
            <p className="qs-feedback">{recFeedback?.effective ? recFeedback.text : tx(S.recovered)}</p>
            <p className="qs-feedback qs-feedback--small">{tx(ch.effective)}</p>
            <button type="button" className="qs-btn qs-btn--primary qs-continue" onClick={next}>{tx(S.continue)}</button>
          </div>
        )}
      </div>
    );
  } else if (step.t === 'branch' && branch) {
    const opts = branchOptions(run, branch);
    const chosen = branch.choice?.options.find((o) => o.id === run.branch?.choice);
    panel = (
      <div className="qs-panel qs-panel--branch" data-branch={branch.id} data-sub={sub}>
        <p className="qs-eyebrow">{tx(S.event)} <span className="qs-chip">{tx(S.noXpEvent)}</span></p>
        <p className="qs-h2">{tx(branch.text)}</p>
        {sub === 'scene' && (
          <>
            {branch.scene.slice(1).map((l, i) => <p key={i} className="qs-caption">{tx(l)}</p>)}
            <button type="button" className="qs-btn qs-btn--primary qs-next" onClick={() => { haptic.tap(); if (branch.choice) setSub('choice'); else { onRun(chooseBranch(run, m, null)); setSub('feedback'); } }}>{tx(S.next)}</button>
          </>
        )}
        {sub === 'choice' && branch.choice && (
          <>
            <p className="qs-prompt">{tx(branch.choice.prompt)}</p>
            <div className="qs-opts" role="radiogroup">
              {opts.map((o) => (
                <button key={o.id} type="button" className="qs-opt" data-opt={o.id} onClick={() => {
                  haptic.decide();
                  onRun(chooseBranch(run, m, o.id));
                  setSub('feedback');
                  setBubbles([]);
                  if (o.effective) { setLight('warm'); play([{ who: 'students', action: 'brighten' }, { who: 's0', action: 'nod' }]); } else { setLight('dim'); play([{ who: 's0', action: 'confused' }]); }
                }}><span className="qs-opt__txt">{tx(o.text)}</span></button>
              ))}
            </div>
          </>
        )}
        {sub === 'feedback' && (
          <div className={'qs-consequence ' + (chosen?.effective === false ? 'is-less' : 'is-good')}>
            {chosen && <p className="qs-feedback">{tx(chosen.feedback)}</p>}
            <p className="qs-draft">{tx(S.eventDraft)}</p>
            <button type="button" className="qs-btn qs-btn--primary qs-continue" onClick={next}>{tx(S.continue)}</button>
          </div>
        )}
      </div>
    );
  } else if (step.t === 'results') {
    panel = <Results mission={m} run={run} gains={gains} onReplay={onReplay} onExit={onExit} />;
  }

  const doneN = run.results.filter(Boolean).length;
  return (
    <main className={'qs-mission qs-subj--' + m.id} data-step={step.t + ((step as { i?: number }).i ?? '')} data-sub={sub} data-xp={run.xp} data-readiness={run.readiness}
      data-branch={run.branch ? `${run.branch.id}@${run.branch.after}` : ''} style={{ ['--accent' as string]: room.accent }}>
      <header className="qs-hud">
        <button type="button" className="qs-icon qs-leave" aria-label={tx(S.back)} onClick={() => { if (leave || step.t === 'results') onExit(); else { setLeave(true); window.setTimeout(() => setLeave(false), 3000); } }}>
          <span aria-hidden="true" className="qs-chev">‹</span>
        </button>
        <div className="qs-hud__title">
          <span className="qs-hud__subj">{tx(S.subject[m.id])} · {tx(m.teacher.name)}</span>
          <span className="qs-dots" aria-label={fmt(tx(S.challengeOf), { n: Math.min(4, doneN + (step.t === 'challenge' ? 1 : 0)) || 1 })}>
            {m.challenges.map((c, i) => <i key={c.id} className={run.results[i] ? (run.results[i]!.correct ? 'is-good' : 'is-less') : (step.t === 'challenge' && step.i === i ? 'is-now' : '')} />)}
          </span>
        </div>
        <div className="qs-hud__xp"><CountUp value={run.xp} /> <small>{tx(S.xp)}</small></div>
      </header>
      {leave && <p className="qs-toast" role="status">{tx(S.leaveConfirm)}</p>}
      <div className="qs-stagebox">
        <Stage room={room} teacher={teacherLook} shot={shot} light={light} cue={cue} bubbles={bubbles} evidence={evidence} board={board} decor={save.equipped.decor}
          label={tx(m.title)} enter={step.t === 'intro'} />
        <div className="qs-clock" title={tx(S.storyClock)}>
          <span className="qs-clock__label">{tx(S.classTime)}</span>
          <span className="qs-clock__arc"><i style={{ width: minute * 10 + '%' }} />{[2, 5, 7].map((x) => <b key={x} style={{ left: x * 10 + '%' }} />)}</span>
          <span className="qs-clock__t t-num"><bdi>{fmt(tx(S.minuteN), { m: minute })}</bdi></span>
        </div>
        <div className="qs-ready">
          <span className="qs-ready__label">{tx(S.readiness)}</span>
          <Meter value={run.readiness} label={tx(S.readiness)} />
          <span className="qs-ready__n t-num"><bdi>{run.readiness}%</bdi></span>
        </div>
      </div>
      {panel}
    </main>
  );
}

function Interaction({ c, view, onSubmit, flagged, locked }: { c: Challenge; view: ReturnType<typeof viewOf>; onSubmit: (a: Answer) => void; flagged?: string[]; locked?: string[] }) {
  const { tx } = useLocale();
  switch (c.kind) {
    case 'mcq': return <Mcq items={view.mcq!} onSubmit={onSubmit} flagged={flagged} locked={locked} />;
    case 'order': return <Order items={view.order!} onSubmit={onSubmit} flagged={flagged} />;
    case 'dropdown': return <Dropdown template={tx(c.template)} slots={view.dropdown!} onSubmit={onSubmit} flagged={flagged} />;
    case 'match': return <Match groups={view.match!.groups} responses={view.match!.responses} onSubmit={onSubmit} flagged={flagged} />;
  }
}

function PowerRow({ save, onUse }: { save: QuestSave; onUse: (id: string) => void }) {
  const { tx } = useLocale();
  const ids = ['pu-replay', 'pu-evidence'].filter((id) => (save.powerups[id] ?? 0) > 0);
  if (!ids.length) return null;
  return (
    <div className="qs-powers" aria-label={tx(S.powerups)}>
      {ids.map((id) => <button key={id} type="button" className="qs-chipbtn" data-power={id} onClick={() => onUse(id)}>{tx(S.item[id])} <b className="t-num">×{save.powerups[id]}</b></button>)}
    </div>
  );
}

/** QA only (?qa=1): a subtle marker on team-written text pending Alef review. Players never see it. */
const QA = (() => { try { return new URLSearchParams(window.location.search).get('qa') === '1'; } catch { return false; } })();
function Draft({ l }: { l?: { draft?: boolean } }) {
  const { tx } = useLocale();
  if (!QA || !l?.draft) return null;
  return <span className="qs-draftmark">{tx(S.draftMark)}</span>;
}
