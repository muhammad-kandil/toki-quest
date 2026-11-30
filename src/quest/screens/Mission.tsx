/**
 * One mission run: intro → C1 MCQ → C2 order → C3 drop-downs → C4 match → complete.
 * Each challenge runs Show → Ask → Commit → Consequence → (Recovery) → Glide (MOTION_SPEC §2):
 * a painted plate per beat with a camera move, the question sheet rising over it, the room
 * warming on an effective decision (+25 stamp, XP count-up, readiness fill) or cooling on a
 * less effective one, where a named student voices the confusion and a playable recovery
 * follows (no XP). At most one seeded classroom moment (branch) plays between C2 and C4.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useLocale } from '../../i18n/LocaleContext';
import type { BranchEvent, Challenge, Mission, MissionId } from '../data/types';
import {
  advance, branchOptions, chooseBranch, chooseRecovery, choiceOptions, hintLevel, mismatches, recoveryOf, slotEnd, slotStart, submit, submitRecovery, viewOf,
  READINESS_START, type Answer, type RunState,
} from '../engine/run';
import { Stage, type Board, type BoardContent, type Bubble, type Cue, type Light, type Shot, type Who } from '../anim/Stage';
import { ROOMS, SCENE_BOARD, bust, hasScene, plate as plateOf, sceneAspect, sceneSteps, withOutfit, type Beat } from '../art/manifest';
import { Meter, Stamp } from '../anim/Reward';
import { Dropdown, Match, Mcq, Order, useDealIn, type CastFace } from '../ui/Interactions';
import { Hud, type Pip } from '../ui/Hud';
import { QIcon } from '../ui/icons';
import { haptic } from '../../teacher/haptics';
import { S, fmt, fmtNum, pct } from '../strings';
import { dur, ease, isReduced, wait } from '../motion';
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
  onNextRoom?: (id: MissionId) => void;
  onPowerup: (id: string) => boolean;
  /** In a mission, the app's Back (browser, Android, Telegram) calls the same two-tap leave as the HUD ‹. */
  registerBack?: (fn: (() => void) | null) => void;
}

const QS = (() => { try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); } })();
const QA = QS.get('qa') === '1';
// Flat stand-in rigs are a dev harness only (npm run dev + ?rigs=1); a production build never renders them.
const RIGS = import.meta.env.DEV && QS.get('rigs') === '1';
const KIND_SHOT: Record<Challenge['kind'], Shot> = { mcq: 'show', order: 'show', dropdown: 'studentA', match: 'group' };
/** Plate height and sheet top as fractions of the viewport (from Layla's 390×844 mocks). */
const FRAME: Record<string, [number, number]> = {
  mcq: [0.47, 0.355], order: [0.36, 0.245], dropdown: [0.5, 0.39], match: [0.3, 0.2],
  show: [0.66, 0.53], consequence: [0.64, 0.535], recovery: [0.42, 0.3], branch: [0.42, 0.3], results: [0.39, 0.237],
};

function useVh() {
  const [vh, setVh] = useState(() => (typeof window !== 'undefined' ? window.innerHeight : 844));
  useEffect(() => { const f = () => setVh(window.innerHeight); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return vh;
}

export function MissionScreen({ mission: m, run, save, onRun, onFinish, onExit, onReplay, onNextRoom, onPowerup, registerBack }: Props) {
  const { tx, lang, dir } = useLocale();
  const vh = useVh();
  const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
  const room = ROOMS[m.id];
  const step = run.step;
  const stepI = (step as { i?: number }).i;
  const initialSub = (): Sub => {
    if (step.t === 'challenge') return run.results[step.i] ? 'consequence' : 'show';
    // after a reload mid-recovery, an attempt already made goes straight back to the task (QA m-1)
    if (step.t === 'recovery') return run.results[step.i]?.recovered ? 'done' : (run.results[step.i]?.attempts ?? 0) > 0 ? 'task' : 'scene';
    if (step.t === 'branch') return run.branch?.done ? 'feedback' : 'scene';
    return 'show';
  };
  // `sub` belongs to one step: a new step starts from its own initial sub on its very first render
  // (no stale sub from the previous step), and a late callback from an old step cannot change it.
  const stepKey = step.t + (stepI ?? '');
  const [subState, setSubState] = useState<{ k: string; v: Sub }>(() => ({ k: stepKey, v: initialSub() }));
  const sub: Sub = subState.k === stepKey ? subState.v : initialSub();
  const keyRef = useRef(stepKey);
  keyRef.current = stepKey;
  const setSub = (f: Sub | ((s: Sub) => Sub)) => {
    const k = stepKey, init = initialSub();
    setSubState((cur) => {
      if (k !== keyRef.current) return cur;
      const base = cur.k === k ? cur.v : init;
      return { k, v: typeof f === 'function' ? f(base) : f };
    });
  };
  const [beat, setBeat] = useState(0);
  const [shot, setShot] = useState<Shot>(step.t === 'intro' ? 'enter' : 'show');
  const [light, setLight] = useState<Light>('neutral');
  const [cue, setCue] = useState<Cue | undefined>();
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [fresh, setFresh] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [leave, setLeave] = useState(false);
  const [gains, setGains] = useState<RunGains | undefined>();
  const [recFeedback, setRecFeedback] = useState<{ text: string; effective: boolean } | null>(null);
  const [lockedOpts, setLockedOpts] = useState<string[]>([]);
  const finished = useRef(false);
  const cueN = useRef(0);
  const sheet = useRef<HTMLDivElement>(null);
  const play = (steps: Cue['steps']) => setCue({ key: String(++cueN.current), steps });
  const name = (w: Who) => (w === 'teacher' ? tx(m.teacher.name) : tx(room.cast[w]));
  /** In C3 the voice follows this run's variant: A = the content misconception, B = right but unexplained. */
  const voice = (c?: Challenge): Who => (c?.kind === 'dropdown' && run.variant === 'B' ? 'B' : 'A');

  const ch = step.t === 'challenge' || step.t === 'recovery' ? m.challenges[step.i] : undefined;
  const view = useMemo(() => (ch ? viewOf(run, ch) : undefined), [ch, run.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const branch: BranchEvent | undefined = run.branch ? m.branches.find((b) => b.id === run.branch!.id) : undefined;
  const res = step.t === 'challenge' ? run.results[step.i] : undefined;
  // Recovery help comes from the saved run (survives a reload): attempts → hint level; the last reattempt stays
  // on screen with its own misplaced parts flagged, so the highlights always match what the player sees (QA M-1, m-1).
  const recRes = step.t === 'recovery' ? run.results[step.i] : undefined;
  const tries = recRes?.attempts ?? 0;
  const lastTry = recRes && !recRes.recovered ? recRes.last : undefined;
  const wrong = ch && lastTry ? mismatches(ch, lastTry) : [];

  // story clock (minutes into the Launch): glides to the slot's end after each consequence
  const minute = step.t === 'intro' ? 0 : step.t === 'results' ? 10 : ch ? (sub === 'consequence' || step.t === 'recovery' ? slotEnd(ch.slot) : slotStart(ch.slot)) : slotEnd(m.challenges[run.branch?.after ?? 1].slot);

  /* ---------- C4 group tiles: two cast members per group (bible §3: 1 = A + D, 2 = B + D, 3 = C + D) ---------- */
  const groupCast = useMemo(() => {
    const who: Who[][] = [['A', 'D'], ['B', 'D'], ['C', 'D']];
    return Object.fromEntries(m.challenges[3].groups.map((g, i) => [g.id, (who[i] ?? ['D']).map((w): CastFace => {
      const nm = name(w);
      return { who: w, name: nm, initial: Array.from(nm)[0] ?? '', src: bust(m.id, w) };
    })]));
  }, [m.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- the C3 mini-whiteboards (verbatim, CHARACTER_BIBLE) ---------- */
  // (a painted scene has the real board: no stand-in mini-boards there)
  const c3Boards = (focus?: Who): Board[] => (room.boards && !hasScene(m.id)
    ? (['A', 'B'] as const).filter((w) => !focus || w === focus).map((w, k) => ({ who: w, name: name(w), text: room.boards![w === 'A' ? 0 : 1], rim: room.boardRims![w === 'A' ? 0 : 1], side: (focus ? 'start' : k === 0 ? 'start' : 'end') as 'start' | 'end', focus: !!focus }))
    : []);

  /* ---------- choreography per step ---------- */
  useEffect(() => {
    setBubbles([]); setBoards([]); setPinned(false); setRecFeedback(null); setLockedOpts([]); setFresh(false);
    if (step.t === 'intro') {
      setShot('enter'); setLight('neutral'); setBeat(0);
      const t = window.setTimeout(() => setShot('intro'), 60);
      return () => window.clearTimeout(t);
    }
    if (step.t === 'challenge') {
      const c = m.challenges[step.i];
      const s = initialSub();
      setSub(s);
      setLight('neutral');
      if (s === 'consequence') { setShot('pull'); return; }
      setShot(KIND_SHOT[c.kind]);
      showBeat(c);
    }
    if (step.t === 'recovery') {
      const c = m.challenges[step.i];
      const v = voice(c);
      setSub(initialSub()); setLight('cool'); setShot(v === 'B' ? 'studentB' : 'studentA'); setBeat(0);
      setBubbles([{ who: v, name: name(v), text: tx(recoveryOf(run, c).scene[0]), side: c.kind === 'dropdown' && room.boards ? 'end' : 'start' }]);
      if (c.kind === 'dropdown') setBoards(c3Boards(v));
      play([{ who: v, action: 'confused' }, { who: 'teacher', action: 'headTurn', delay: 0.4 }]);
    }
    if (step.t === 'branch' && branch) {
      setSub(initialSub()); setLight('neutral'); setShot('hero'); setBeat(0);
      setBubbles([{ who: 'C', name: name('C'), text: tx(branch.scene[0] ?? branch.text) }]);
      play([{ who: 'C', action: 'raise' }, { who: 'teacher', action: 'think', delay: 0.3 }]);
    }
    if (step.t === 'results') { setShot('hero'); setLight(run.xp >= 75 ? 'warm' : 'neutral'); play([{ who: 'teacher', action: 'smile' }, { who: 'students', action: 'nod', delay: 0.4, opts: { small: true } }]); }
  }, [step.t, stepI]); // eslint-disable-line react-hooks/exhaustive-deps

  /** "Show, then ask": a short classroom beat before each question (tap to skip). */
  function showBeat(c: Challenge) {
    switch (c.kind) {
      case 'mcq': play([{ who: 'teacher', action: 'point' }, { who: 'students', action: 'headTurn', delay: 0.5 }]); break;
      case 'order': play([{ who: 'teacher', action: 'point' }, { who: 'students', action: 'think', delay: 0.6 }]); break;
      case 'dropdown':
        setBoards(c3Boards());
        play([{ who: 'A', action: 'raise' }, { who: 'B', action: 'confused', delay: 0.5 }, { who: 'teacher', action: 'headTurn', delay: 0.8 }]);
        if (!isReduced()) window.setTimeout(() => setShot((s) => (s === 'studentA' ? 'studentB' : s)), 1500);
        break;
      case 'match':
        // the camera visits each group, then settles
        play([{ who: 'students', action: 'headTurn' }, { who: 'teacher', action: 'nod', delay: 0.6 }]);
        if (!isReduced()) { window.setTimeout(() => setShot((s) => (s === 'group' ? 'studentA' : s)), 200); window.setTimeout(() => setShot((s) => (s === 'studentA' ? 'studentB' : s)), 1400); }
        break;
    }
    void wait(dur.beat).then(() => setSub((s) => (s === 'show' ? 'ask' : s)));
  }
  const skipShow = () => { haptic.tap(); setSub('ask'); };
  // every new beat starts at the top of the page (a pick may have scrolled the last one)
  useEffect(() => { try { window.scrollTo(0, 0); } catch { /* ignore */ } }, [stepKey, sub === 'consequence', sub === 'done', sub === 'task', sub === 'feedback']); // eslint-disable-line react-hooks/exhaustive-deps
  // ask: the camera eases in on the focus point (1.05 → 1.08)
  useEffect(() => { if (step.t === 'challenge' && sub === 'ask') setShot('ask'); }, [stepKey, sub === 'ask']); // eslint-disable-line react-hooks/exhaustive-deps

  // the sheet rises at each new beat (dur.card, expo.out)
  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    if (isReduced()) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.15, clearProps: 'opacity' }); return; }
    gsap.fromTo(el, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: sub === 'consequence' ? dur.reveal : dur.card, ease: ease.out, clearProps: 'transform,opacity' });
  }, [step.t, stepI, sub === 'consequence', sub === 'done', sub === 'task', sub === 'feedback']); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (a: Answer) => {
    if (step.t !== 'challenge') return;
    const r = submit(run, m, a);
    onRun(r.run);
    setFresh(true);
    setSub('consequence');
    setBubbles([]); setBoards([]);
    if (r.correct) {
      haptic.success();
      setLight('warm'); setShot('pull');
      play([{ who: 'students', action: 'aha' }, { who: 'students', action: 'nod', delay: 0.5 }, { who: 'teacher', action: 'smile', delay: 0.3 }]);
    } else {
      const v = voice(m.challenges[step.i]);
      setLight('cool'); setShot(v === 'B' ? 'studentB' : 'studentA');
      play([{ who: v, action: 'confused' }, { who: v, action: 'raise', delay: 1.0 }, { who: v === 'A' ? 'B' : 'A', action: 'headTurn', delay: 0.4 }]);
      setBubbles([{ who: v, name: name(v), text: tx(recoveryOf(run, m.challenges[step.i]).scene[0]) }]);
    }
  };

  const recoveryDone = () => {
    haptic.success();
    setSub('done'); setLight('warm'); setBubbles([]);
    play([{ who: voice(ch), action: 'aha' }, { who: 'teacher', action: 'nod', delay: 0.2 }]);
  };
  const pickRecovery = (id: string) => {
    haptic.decide();
    const r = chooseRecovery(run, m, id);
    onRun(r.run);
    setRecFeedback(r.feedback ? { text: tx(r.feedback), effective: r.effective } : null);
    if (r.effective) recoveryDone(); else { setLockedOpts((l) => [...l, id]); play([{ who: voice(ch), action: 'confused' }]); }
  };
  const commitRecovery = (a: Answer) => {
    const r = submitRecovery(run, m, a);
    onRun(r.run);
    if (r.correct) recoveryDone();
    else play([{ who: voice(ch), action: 'confused' }]);
  };

  const next = () => {
    haptic.tap();
    play([{ who: 'students', action: 'rest' }, { who: 'teacher', action: 'rest' }]);
    onRun(advance(run, m));
  };

  // complete: record the run once
  useEffect(() => {
    if (step.t === 'results' && !finished.current) { finished.current = true; setGains(onFinish(run)); }
  }, [step.t]); // eslint-disable-line react-hooks/exhaustive-deps

  const leaveTap = () => { if (leave || step.t === 'results') onExit(); else { haptic.tap(); setLeave(true); window.setTimeout(() => setLeave(false), 3000); } };
  useEffect(() => { registerBack?.(leaveTap); });
  useEffect(() => () => registerBack?.(null), []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- frame: plate beat, plate height, sheet top ---------- */
  let frameKey: string = 'recovery';
  let beatId: Beat = 'intro';
  if (step.t === 'intro') beatId = 'intro';
  else if (step.t === 'challenge' && ch) {
    if (sub === 'consequence') { frameKey = 'consequence'; beatId = res?.correct ? 'effective' : 'less'; } else { frameKey = sub === 'show' ? 'show' : ch.kind; beatId = (['c1', 'c2', 'c3', 'c4'] as const)[step.i]; }
  } else if (step.t === 'recovery') { frameKey = sub === 'scene' ? 'show' : sub === 'done' ? 'consequence' : 'recovery'; beatId = sub === 'scene' ? 'less' : 'recovery'; }
  else if (step.t === 'branch') { frameKey = sub === 'scene' ? 'show' : 'branch'; beatId = 'branch'; }
  else if (step.t === 'results') { frameKey = 'results'; beatId = 'complete'; }
  const [pf, sf] = FRAME[frameKey] ?? FRAME.recovery;
  let sheetTop = Math.max(118, Math.round(vh * sf));
  let plateH = step.t === 'intro' ? 0 : Math.max(sheetTop + 90, Math.round(vh * pf));
  // Q-01: on short phones the plate gives way first, so the question and its Confirm fit (STYLE_GUIDE §4)
  const ASKING = frameKey === 'mcq' || frameKey === 'order' || frameKey === 'dropdown' || frameKey === 'match' || frameKey === 'recovery' || frameKey === 'branch';
  if (ASKING && vh <= 820) {
    plateH = vh <= 640 ? 200 : Math.max(200, Math.round(vh * 0.3));
    sheetTop = plateH - 70;
  } else if (frameKey === 'consequence' && vh <= 820) {
    plateH = Math.max(220, Math.round(vh * 0.42));
    // quest2 q2-1: on short phones the result card starts below the scene so the student's line stays readable
    sheetTop = vh <= 640 ? plateH - 8 : plateH - 110;
  }
  // A painted scene (one portrait classroom, top-aligned) keeps the whole class in view: the sheet starts
  // under the students' faces (image y ≈ .66), never over them. Short phones keep the Q-01 rule.
  const sceneRoom = hasScene(m.id);
  const imgH = sceneRoom ? Math.round(vw * 1.04 * sceneAspect(m.id)) : 0;
  if (sceneRoom && vh > 820) {
    if (step.t === 'intro') plateH = imgH;
    else if (frameKey === 'consequence') { plateH = Math.max(plateH, Math.round(imgH * 0.86)); sheetTop = Math.max(sheetTop, Math.round(imgH * 0.66)); }
    else { sheetTop = Math.round(imgH * 0.66); plateH = sheetTop + 44; }
  }
  // scene states: a beat may be a short sequence of states of the one painted room (Maths C3: Alya's hand → Ms. Sara asks → unsure → oops)
  const chKey = ch ? (['c1', 'c2', 'c3', 'c4'] as const)[(step as { i: number }).i] : undefined;
  const recovered = step.t === 'recovery' && sub === 'done';
  const steps = sceneSteps(m.id, beatId, chKey, recovered);
  const sceneKey = beatId + (chKey ?? '') + (recovered ? ':r' : '') + (steps ? steps.map((s) => s.state).join() : '');
  const [scene, setScene] = useState<{ k: string; i: number }>({ k: '', i: 0 });
  // the intro follows its lines (the bell, then the learning intention); challenges follow the clock (`at`)
  const sceneStep = step.t === 'intro' && steps
    ? steps.reduce((k, s, i) => ((s.beat ?? 0) <= beat ? i : k), 0)
    : scene.k === sceneKey ? scene.i : 0;
  useEffect(() => {
    setScene({ k: sceneKey, i: 0 });
    if (!steps) return;
    let live = true;
    steps.forEach((s, i) => { if (i && s.at !== undefined) void wait(s.at).then(() => { if (live) setScene((c) => (c.k === sceneKey && c.i < i ? { k: sceneKey, i } : c)); }); });
    return () => { live = false; };
  }, [sceneKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const plate = plateOf(m.id, beatId, chKey, sceneStep, recovered);

  /* ---------- live board content (the painted screen is blank: the game writes on it) ---------- */
  const boardDef = SCENE_BOARD[m.id];
  const board: BoardContent | null = (() => {
    if (!boardDef || !plate.state?.board) return null;
    const s5 = plate.state.id === 's5-board';
    const solved = chKey === 'c3' && (beatId === 'effective' || recovered);
    // an equation stays left-to-right with Arabic-Indic digits: LRM marks stop bidi reordering "٥ = ١٢"
    const ltrEq = (s: string) => (lang === 'ar' ? '‎' + fmtNum(lang, s).split(' ').join('‎ ‎') + '‎' : s);
    const eq = ltrEq(boardDef.content.equation);
    if (s5 && solved) return { key: 'solution', lines: [eq, ltrEq(boardDef.content.solution + ' ✓')], essential: 1, tone: 'teal', ltr: true };
    if (s5) return { key: 'intention', lines: [tx(boardDef.content.intention)], ticks: 3, essential: 1, tone: 'white' };
    if (chKey === 'c2' || chKey === 'c3' || chKey === 'c4') return { key: 'equation', lines: [eq], essential: 1, tone: 'white', ltr: true };
    return null;
  })();
  const teacherLook = withOutfit(room.teacher, save.equipped.outfit);

  /* ---------- HUD ---------- */
  const pips: Pip[] = m.challenges.map((_, i) => {
    const r = run.results[i];
    if (r) return r.correct ? 'done' : 'ring';
    return (step.t === 'challenge' || step.t === 'recovery') && step.i === i ? 'now' : '';
  });
  const nShown = step.t === 'challenge' || step.t === 'recovery' ? step.i + 1 : Math.min(4, run.results.filter(Boolean).length + (step.t === 'intro' ? 1 : 0)) || 1;
  const eyebrow = (c: Challenge, i: number) => fmtNum(lang, `${fmt(tx(S.challengeN), { n: i + 1 })} · ${c.slot.replace('-', '–')} ${tx(S.minAbbr)}`) + ' · ' + tx(S.kind[c.kind]);

  /* ---------- panel ---------- */
  let panel: React.ReactNode = null;
  let caption: string | undefined;
  if (step.t === 'intro') {
    const beats = [...m.intro, ...(m.stimulus ? [m.stimulus] : [])];
    const last = beat >= beats.length - 1;
    panel = (
      <div className="qs-intro qs-panel--intro" data-beat={beat} ref={sheet}>
        <p className="qs-eyebrow qs-eyebrow--film">{fmtNum(lang, tx(S.missionLine))} · {tx(S.launch)}</p>
        <h1 className="qs-display">{tx(m.title)}</h1>
        <p className="qs-intro__meta">{tx(S.subject[m.id])} · {fmtNum(lang, fmt(tx(S.gradeN), { n: m.grade }))} · {tx(m.teacher.name)}</p>
        <p className="qs-intro__topic">{tx(m.topic)}</p>
        <div className={'qs-intro__cap glass' + (m.stimulus && last ? ' is-stimulus' : '')} key={beat} aria-live="polite">
          <p>{tx(beats[beat])}<Draft l={beats[beat]} /></p>
          <span className="qs-intro__dots" aria-hidden="true">{beats.map((_, i) => <i key={i} className={i === beat ? 'is-on' : ''} />)}</span>
        </div>
        <div className="qs-kinds">
          {m.challenges.map((c) => <span key={c.id} className="qs-kinds__k"><QIcon name={c.kind} size={17} /><small>{tx(S.kind[c.kind])}</small></span>)}
        </div>
        <div className="qs-confirm-bar qs-confirm-bar--film">
        {!last
          ? (
            <div className="qs-row2">
              <button type="button" className="qs-btn qs-btn--glass" onClick={() => { haptic.tap(); setBeat(beats.length - 1); }}>{tx(S.skip)}</button>
              <button type="button" className="qs-btn qs-btn--paper qs-next" onClick={() => { haptic.tap(); setBeat(beat + 1); if (beat === 0) setShot('board'); }}>{tx(S.next)}<span className="qs-chev"><QIcon name="next" size={17} /></span></button>
            </div>
          )
          : <button type="button" className="qs-btn qs-btn--paper qs-btn--block qs-start" onClick={() => { haptic.decide(); onRun(advance(run, m)); }}>{tx(S.start)}<span className="qs-chev"><QIcon name="next" size={17} /></span></button>}
        <p className="qs-intro__foot">{tx(S.challengesXp)}</p>
        </div>
      </div>
    );
  } else if (step.t === 'challenge' && ch && view && sub !== 'consequence') {
    if (ch.kind === 'mcq' && sub === 'show') caption = tx(m.intro[0]);
    panel = (
      <div className="qs-sheet qs-panel" data-kind={ch.kind} ref={sheet} style={{ marginTop: sheetTop }}>
        <div className="qs-grab" aria-hidden="true" />
        <p className="qs-eyebrow">{eyebrow(ch, step.i)}</p>
        <h2 className="qs-h1">{tx(ch.title)}</h2>
        {ch.evidence && <p className="qs-stim" data-evidence="1">{tx(ch.evidence)}</p>}
        <p className={'qs-prompt' + (ch.kind === 'order' || ch.kind === 'match' ? ' qs-prompt--long' : '')}>{tx(ch.prompt)}</p>
        {sub === 'show' && <button type="button" className="qs-btn qs-btn--ghost qs-btn--block qs-skipbeat" onClick={skipShow}>{tx(S.next)}</button>}
        {sub === 'ask' && (
          <>
            <PowerRow save={save} onUse={(id) => { if (!onPowerup(id)) return; if (id === 'pu-replay') { setSub('show'); setShot(KIND_SHOT[ch.kind]); showBeat(ch); } else setPinned(true); }} />
            {pinned && (m.stimulus || m.intro[0]) && <p className="qs-pin"><b>{tx(S.evidence)}:</b> {tx(m.stimulus ?? m.intro[0])}</p>}
            <Interaction c={ch} view={view} onSubmit={commit} cast={groupCast} accent={room.accent} />
          </>
        )}
      </div>
    );
  } else if (step.t === 'challenge' && ch && res) {
    const good = res.correct;
    const before = Math.max(READINESS_START, run.readiness - (good ? 15 : 3));
    const last = step.i === 3;
    const nextSlot = !last ? m.challenges[step.i + 1].slot.replace('-', '–') : '';
    panel = (
      <div className="qs-reswrap" ref={sheet} style={{ marginTop: Math.max(sheetTop, plateH - 150) }}>
        <div className={'qs-card qs-res qs-consequence ' + (good ? 'is-good' : 'is-less')} data-correct={good ? '1' : '0'} aria-live="polite">
          <p className="qs-eyebrow qs-res__eb"><QIcon name={good ? 'good' : 'mixed'} size={17} /><span>{tx(good ? S.effective : S.lessEffective)}</span></p>
          <p className="qs-res__line">{tx(good ? ch.effective : ch.lessEffective)}</p>
          {good && (
            <Stamp className="qs-xpstamp" delay={isReduced() ? 0 : 0.5}>
              <span className="qs-xpstamp__in"><b>{fmtNum(lang, '+25')}</b><span>{tx(S.xp)}</span></span>
            </Stamp>
          )}
          <div className="qs-meter">
            <span className="qs-meter__lb">{tx(S.readinessShort)}<small>{tx(S.simulated)}</small></span>
            <Meter value={run.readiness} from={fresh ? before : run.readiness} start={READINESS_START} label={tx(S.readiness)} delay={good ? 1.0 : 0.3} />
            <span className="qs-meter__v t-num"><bdi>{fmtNum(lang, before)}{lang === 'ar' ? ' ← ' : ' → '}{pct(lang, run.readiness)}</bdi></span>
          </div>
        </div>
        <button type="button" className="qs-btn qs-btn--block qs-continue" onClick={next}>
          {good ? (last ? tx(S.continue) : fmtNum(lang, fmt(tx(S.nextMinute), { m: nextSlot }))) : tx(S.recoverMoment)}<span className="qs-chev"><QIcon name="next" size={17} /></span>
        </button>
      </div>
    );
  } else if (step.t === 'recovery' && ch && view) {
    const rec = recoveryOf(run, ch);
    const scene = rec.scene;
    const level = hintLevel(tries);
    const choose = rec.task === 'choose' && rec.choice;
    const L = lang === 'ar' ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
    panel = sub === 'done' ? (
      <div className="qs-reswrap qs-panel--recovery" data-sub={sub} ref={sheet} style={{ marginTop: Math.max(sheetTop, plateH - 150) }}>
        <div className="qs-card qs-res is-recovered" data-recovered="1" aria-live="polite">
          <p className="qs-eyebrow qs-res__eb"><span className="qs-ringmark" aria-hidden="true" /><span>{tx(S.momentRecovered)}</span></p>
          <p className="qs-res__line">{recFeedback?.effective ? recFeedback.text : tx(S.recovered)}</p>
          <p className="qs-res__small">{tx(ch.effective)}</p>
          <span className="qs-chip">{tx(S.noXpRecovery)}</span>
        </div>
        <button type="button" className="qs-btn qs-btn--block qs-continue" onClick={next}>{tx(S.continue)}<span className="qs-chev"><QIcon name="next" size={17} /></span></button>
      </div>
    ) : (
      <div className="qs-sheet qs-panel qs-panel--recovery" data-kind={ch.kind} data-sub={sub} data-task={choose ? 'choose' : 'reattempt'} data-variant={ch.recovery.variants ? run.variant ?? '' : ''} ref={sheet} style={{ marginTop: sheetTop }}>
        <div className="qs-grab" aria-hidden="true" />
        <p className="qs-eyebrow qs-eyebrow--rose">{tx(S.recovery)} · {tx(ch.title)}</p>
        {sub === 'scene' && (
          <>
            <p className="qs-storyline" key={beat}>{tx(scene[Math.min(beat, scene.length - 1)])}<Draft l={scene[Math.min(beat, scene.length - 1)]} /></p>
            <button type="button" className="qs-btn qs-btn--block qs-next" onClick={() => {
              haptic.tap();
              if (beat + 1 < scene.length) { setBeat(beat + 1); setBubbles([]); play([{ who: 'teacher', action: 'point' }]); } else { setSub('task'); setShot('board'); setBubbles([]); setLight('neutral'); play([{ who: 'teacher', action: 'talk', opts: { text: tx(choose && rec.choice ? rec.choice.prompt : S.recoveryTry) } }]); }
            }}>{tx(S.next)}<span className="qs-chev"><QIcon name="next" size={17} /></span></button>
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
                <Dealt className="qs-opts qs-int--recovery">
                  {choiceOptions(run, rec.choice, `${ch.id}:recovery:${run.variant ?? ''}`).map((o, i) => (
                    <button key={o.id} type="button" role="radio" aria-checked={false} className={'qs-card qs-opt' + (lockedOpts.includes(o.id) ? ' is-flagged' : '')} data-opt={o.id}
                      disabled={lockedOpts.includes(o.id)} onClick={() => pickRecovery(o.id)}>
                      <span className="qs-opt__let" aria-hidden="true">{L[i]}</span><span className="qs-opt__tx">{tx(o.text)}</span>
                    </button>
                  ))}
                </Dealt>
              </>
            ) : (
              <>
                <p className="qs-prompt">{tx(S.recoveryTry)}</p>
                <Interaction key={tries} c={ch} view={view} flagged={wrong} initial={lastTry} onSubmit={commitRecovery} cast={groupCast} accent={room.accent} />
              </>
            )}
            {tries >= 2 && <button type="button" className="qs-link qs-moveon" onClick={next}>{tx(S.moveOn)}</button>}
          </>
        )}
        <span className="qs-chip qs-chip--foot">{tx(S.noXpRecovery)}</span>
      </div>
    );
  } else if (step.t === 'branch' && branch) {
    const opts = branchOptions(run, branch);
    const chosen = branch.choice?.options.find((o) => o.id === run.branch?.choice);
    const L = lang === 'ar' ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];
    panel = (
      <div className="qs-sheet qs-panel qs-panel--branch" data-branch={branch.id} data-sub={sub} ref={sheet} style={{ marginTop: sheetTop }}>
        <div className="qs-grab" aria-hidden="true" />
        <p className="qs-eyebrow">{tx(S.event)}</p>
        <h2 className="qs-h1 qs-h1--sm">{tx(branch.text)}<Draft l={branch} /></h2>
        {sub === 'scene' && (
          <>
            {branch.scene.slice(1).map((l, i) => <p key={i} className="qs-storyline">{tx(l)}</p>)}
            <button type="button" className="qs-btn qs-btn--block qs-next" onClick={() => { haptic.tap(); if (branch.choice) setSub('choice'); else { onRun(chooseBranch(run, m, null)); setSub('feedback'); } }}>{tx(S.next)}<span className="qs-chev"><QIcon name="next" size={17} /></span></button>
          </>
        )}
        {sub === 'choice' && branch.choice && (
          <>
            <p className="qs-prompt">{tx(branch.choice.prompt)}</p>
            <Dealt className="qs-opts">
              {opts.map((o, i) => (
                <button key={o.id} type="button" className="qs-card qs-opt" data-opt={o.id} onClick={() => {
                  haptic.decide();
                  onRun(chooseBranch(run, m, o.id));
                  setSub('feedback');
                  setBubbles([]);
                  if (o.effective) { setLight('warm'); play([{ who: 'students', action: 'smile' }, { who: 'C', action: 'nod' }]); } else { setLight('cool'); play([{ who: 'C', action: 'confused' }]); }
                }}><span className="qs-opt__let" aria-hidden="true">{L[i]}</span><span className="qs-opt__tx">{tx(o.text)}</span></button>
              ))}
            </Dealt>
          </>
        )}
        {sub !== 'feedback' && <span className="qs-chip qs-chip--foot">{tx(S.noXpEvent)}</span>}
        {sub === 'feedback' && (
          <div className={'qs-card qs-res qs-res--inline ' + (chosen?.effective === false ? 'is-less' : 'is-good')}>
            {chosen && <p className="qs-res__line">{tx(chosen.feedback)}</p>}
            {QA && <p className="qs-draftmark">{tx(S.eventDraft)}</p>}
            <button type="button" className="qs-btn qs-btn--block qs-continue" onClick={next}>{tx(S.continue)}<span className="qs-chev"><QIcon name="next" size={17} /></span></button>
          </div>
        )}
      </div>
    );
  } else if (step.t === 'results') {
    panel = <Results mission={m} run={run} gains={gains} top={sheetTop} onReplay={onReplay} onExit={onExit} onNextRoom={onNextRoom} />;
  }

  return (
    <main className={'qs-mission qs-subj--' + m.id + (step.t === 'intro' ? ' is-intro' : '')} data-step={step.t + (stepI ?? '')} data-sub={sub} data-xp={run.xp} data-readiness={run.readiness}
      data-branch={run.branch ? `${run.branch.id}@${run.branch.after}` : ''} style={{ ['--accent' as string]: room.accent, minHeight: vh }}>
      <Stage plate={plate} height={plateH} shot={shot} light={light} handoff={step.t === 'intro' ? 'film' : 'sheet'} filmHeight={sceneRoom && vh > 820 ? Math.round(imgH * 0.42) : vh < 760 ? vh : Math.round(vh * (lang === 'ar' ? 0.85 : 0.76))} board={board} scene={sceneRoom}
        bubbles={bubbles} boards={boards} caption={caption} cue={cue} rigs={RIGS ? { teacher: teacherLook, students: room.students } : null}
        label={tx(m.title)} standInLabel={QA ? tx(S.standIn) : undefined} topSafe={12} dir={dir} />
      {step.t !== 'results'
        ? <Hud pips={pips} n={nShown} minute={minute} xp={run.xp} readiness={run.readiness} dim={step.t === 'intro'} onBack={leaveTap} backLabel={tx(S.back)} />
        : <button type="button" className="qs-closeglass glass qs-tocampus" aria-label={tx(S.backToCampus)} onClick={() => { haptic.tap(); onExit(); }}><QIcon name="close" /></button>}
      {leave && <p className="qs-toast glass" role="status">{tx(S.leaveConfirm)}</p>}
      {panel}
    </main>
  );
}

/** `initial`: the player's last reattempt, shown as they left it (with `flagged` computed from that same answer). */
function Interaction({ c, view, onSubmit, flagged, locked, cast, accent, initial }: { c: Challenge; view: ReturnType<typeof viewOf>; onSubmit: (a: Answer) => void; flagged?: string[]; locked?: string[]; cast?: Record<string, CastFace[]>; accent?: string; initial?: Answer }) {
  const { tx } = useLocale();
  switch (c.kind) {
    case 'mcq': return <Mcq items={view.mcq!} onSubmit={onSubmit} flagged={flagged} locked={locked} initial={initial?.kind === 'mcq' ? initial.choice : undefined} />;
    case 'order': return <Order items={view.order!} onSubmit={onSubmit} flagged={flagged} initial={initial?.kind === 'order' ? initial.order : undefined} />;
    case 'dropdown': return <Dropdown template={tx(c.template)} slots={view.dropdown!} onSubmit={onSubmit} flagged={flagged} initial={initial?.kind === 'dropdown' ? initial.picks : undefined} />;
    case 'match': return <Match groups={view.match!.groups} responses={view.match!.responses} onSubmit={onSubmit} flagged={flagged} cast={cast} accent={accent} initial={initial?.kind === 'match' ? initial.pairs : undefined} />;
  }
}

function PowerRow({ save, onUse }: { save: QuestSave; onUse: (id: string) => void }) {
  const { tx, lang } = useLocale();
  const ids = ['pu-replay', 'pu-evidence'].filter((id) => (save.powerups[id] ?? 0) > 0);
  if (!ids.length) return null;
  return (
    <div className="qs-powers" aria-label={tx(S.powerups)}>
      {ids.map((id) => <button key={id} type="button" className="qs-chipbtn" data-power={id} onClick={() => onUse(id)}>{tx(S.item[id])} <b className="t-num">×{fmtNum(lang, save.powerups[id])}</b></button>)}
    </div>
  );
}

/** QA only (?qa=1): a subtle marker on team-written text pending Alef review. Players never see it. */
function Draft({ l }: { l?: { draft?: boolean } }) {
  const { tx } = useLocale();
  if (!QA || !l?.draft) return null;
  return <span className="qs-draftmark">{tx(S.draftMark)}</span>;
}

/** Choice cards that deal in one by one (MOTION_SPEC §3.10); fade and place under reduced motion. */
function Dealt({ className, children }: { className: string; children: React.ReactNode }) {
  const box = useDealIn('.qs-opt');
  return <div className={className} role="radiogroup" ref={box}>{children}</div>;
}
