/**
 * A classroom-universe session (GAME_PACKAGE.md): opening cinematic (first
 * session; its last frame becomes L01, no cut) or the session card → L01 hub →
 * scenarios drawn from the pools (each played with the scene / investigation /
 * interaction machinery) → the ending cinematic (first that applies, checked
 * END-B, END-D, END-C, END-A) → the end card.
 * Safe points are between scenarios: Back saves and leaves; the session
 * resumes at the next draw. Lazy-loaded chunk.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { sfx } from '../../audio/sfx';
import { ambience } from '../../audio/ambience';
import { getTermPass, nextMorning, resource } from '../content';
import {
  completeScenario, currentCode, eligibleUniverseEndings, hash32, endSession, pickUniverseEnding, scenarioAdventure, scenarioByCode, scenarioRand, startSession,
  scenarioFlags, type Draw, type ScenarioResult, type UState,
} from '../engine/universe';
import type { SimState } from '../engine/sim';
import { markShared, passFirst, type GameSave, type PassFirstKind } from '../engine/save';
import { track } from '../analytics';
import { S, fmt } from '../strings';
import { ResourceCard, reducedMotion, useToast } from '../ui';
import { onScene } from '../components/ClassScene';
import { PaintedScene, cameraOn, plate, type Camera } from '../components/PaintedScene';
import { Icon } from '../icons';

/** The end card band frames the plate as the ending's film did. */
const ENDING_CAMERA: Record<string, () => Camera | undefined> = {
  'END-B': () => cameraOn(plate(), 'teacher', 'focus'),
  'END-C': () => ({ zoom: 1.3, focal: { x: 32, y: 58 } }),
};
const ENDING_ICON: Record<string, string> = { 'END-A': 'evidence', 'END-B': 'notebook', 'END-C': 'teams', 'END-D': 'see-why' };
import { EndingFilm, NextMorningFilm, OpeningFilm } from '../components/Cinematic';
import { haptic } from '../haptics';
import { CommunityPanel } from '../components/CommunityPanel';
import { StudentNotes } from '../components/StudentNotes';
import type { Universe, UniverseEnding, Phase as UPhase } from '../types';

const AdventureScreen = lazy(() => import('./AdventureScreen'));

type Phase = 'opening' | 'morning' | 'card' | 'play' | 'ending' | 'closing';
interface Closing { ending: UniverseEnding; order: string[]; eligible: string[]; path: string[]; xp: number; tools: string[]; gained: number; session: number; seed: number; read: number }

interface Props {
  universe: Universe;
  ustate: UState;
  setU: (fn: (s: UState) => UState) => void;
  qaSeed?: number;
  /** 'new' starts a new lesson right away (the opening the first time). */
  entry?: 'continue' | 'new';
  save: GameSave;
  update: (fn: (s: GameSave) => GameSave) => void;
  registerBack: (fn: (() => boolean) | null) => void;
  onExit: () => void;
  onPass: () => void;
}

const PHASE_ORDER: UPhase[] = ['launch', 'facilitate', 'extend'];

export default function SessionScreen({ universe: U, ustate, setU, qaSeed, entry = 'continue', save, update, registerBack, onExit, onPass }: Props) {
  const { tx } = useLocale();
  const toast = useToast();
  const firstEver = !ustate.inSession && ustate.history.length === 0 && ustate.visited.length === 0;
  const [phase, setPhase] = useState<Phase>(firstEver ? 'opening' : 'card');
  const [autoStart, setAutoStart] = useState(false);
  const [closing, setClosing] = useState<Closing | null>(null);
  const [extra, setExtra] = useState<UniverseEnding | null>(null);
  const [share, setShare] = useState(false);
  const startXp = useRef(ustate.xp);
  const startTools = useRef(ustate.tools);
  const stRef = useRef(ustate);
  stRef.current = ustate;
  const still = !!ustate.a11y?.reducedMotion || reducedMotion();

  useEffect(() => { ambience.set('class-working'); }, []);
  useEffect(() => {
    if (phase === 'play') return; // the scenario screen handles Back (pause → campus)
    registerBack(() => { onExit(); return true; });
    return () => registerBack(null);
  });

  /** Start (or resume) a session. `seed` replays a finished session's seed; `auto` drops straight into the hub. */
  const begin = (resume: boolean, opts: { seed?: number; auto?: boolean } = {}) => {
    sfx.play('step');
    if (resume && stRef.current.inSession) {
      track('resume_success', { session: stRef.current.session, at: stRef.current.visited.length });
    } else {
      if (stRef.current.history.length) track('replay_started', { session: stRef.current.session, same_seed: opts.seed !== undefined });
      setU((s) => {
        const n = { ...startSession(s, U), read: [] as string[] };
        if (opts.seed !== undefined) return { ...n, seed: opts.seed };
        return qaSeed !== undefined ? { ...n, seed: (qaSeed + n.session - 1) >>> 0 } : n;
      });
    }
    startXp.current = stRef.current.xp;
    passGained.current = 0;
    startTools.current = stRef.current.tools;
    setAutoStart(!!opts.auto);
    setClosing(null);
    setShare(false);
    // sessions after the first open on a short "Next morning" beat instead of the opening film
    setPhase(!resume && stRef.current.history.length > 0 ? 'morning' : 'play');
    window.scrollTo(0, 0);
  };

  const cur = phase === 'play' ? currentCode(ustate, U) : null;
  // "Start a new lesson": straight into the hub (the opening plays instead the very first time)
  const entered = useRef(false);
  useEffect(() => {
    if (entered.current) return;
    entered.current = true;
    if (entry === 'new' && !firstEver) begin(false, { auto: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Term Pass moves only on meaningful firsts (PASS_FIRSTS); count them for the end card. */
  const passGained = useRef(0);
  const first = (kind: PassFirstKind, id: string) => {
    const stages = getTermPass().stages.length;
    update((g) => { const r = passFirst(g, kind, id, stages); if (r.credited) passGained.current++; return r.save; });
  };

  const onScenarioDone = (draw: Draw, sim: SimState) => {
    const code = draw.code;
    const sc = scenarioByCode(U, code)!;
    const result: ScenarioResult = {
      outcomes: sim.path.map((p) => p.outcome).filter((o) => !o.startsWith('__')),
      outcomeXp: Object.fromEntries(sc.outcomes.map((o) => [o.id, o.xp ?? 0])),
      found: sim.found, flags: sim.flags, students: sim.students, profiles: sim.profiles,
    };
    const r = completeScenario(stRef.current, U, code, result, draw);
    setU(() => r.state);
    // meaningful firsts: a tool used well (good / insight outcome that discovers it), a new evidence path
    for (const oid of result.outcomes) {
      const o = sc.outcomes.find((x) => x.id === oid);
      if (o?.discover && (o.tone === 'good' || o.tone === 'insight')) first('tool-used-well', o.discover);
    }
    for (const prof of Object.values(result.profiles ?? {})) first('new-evidence-path', `${code}:${prof}`);
    setAutoStart(false);
    track('scenario_complete', { scenario: code, xp: r.xpGained, tools: r.newTools.length });
    if (r.newTools.length) update((s) => ({ ...s, toolkit: Array.from(new Set([...s.toolkit, ...r.newTools])) }));
    if (r.xpGained > 0) toast(fmt(tx(S.xpToast), { n: r.xpGained }));
    window.scrollTo(0, 0);
  };

  /** The arc is done: play the first ending that applies (END-B, END-D, END-C, END-A), then the end card. */
  const finishSession = () => {
    const st = stRef.current;
    const order = [...U.endings].sort((a, b) => a.priority - b.priority).map((e) => e.id);
    const eligible = eligibleUniverseEndings(st, U).map((e) => e.id);
    const ending = pickUniverseEnding(st, U).primary;
    const path = st.visited;
    // from the session's own start point (kept in the save), so a reload / resume mid-session still counts everything
    const start = st.sessionStart ?? { xp: startXp.current, tools: startTools.current };
    const tools = st.tools.filter((t) => !start.tools.includes(t));
    const xp = Math.max(0, st.xp - start.xp);
    track('ending_reached', { ending: ending.id, session: st.session, steps: path.length });
    // Term Pass: a new ending is a meaningful first (sessions themselves don't move it)
    first('new-ending', ending.id);
    const gained = passGained.current;
    setU((s) => endSession(s, U, ending.id));
    setClosing({ ending, order, eligible, path, xp, tools, gained, session: st.session, seed: st.seed, read: (st.read ?? []).length });
    void ambience.shot('bell', 0.7);
    haptic.success();
    setPhase('ending');
    window.scrollTo(0, 0);
  };
  useEffect(() => { if (phase === 'play' && !cur) finishSession(); });

  /* ---------------- render ---------------- */
  if (phase === 'play' && cur) {
    const sc = scenarioByCode(U, cur.code)!;
    const base = scenarioAdventure(sc, ustate);
    // L01 hub: the three students plus ONE object, rotating per session (seeded)
    const hubObjects = cur.code === U.entry && base.objects.length > 1 ? [base.objects[hash32(`${ustate.seed}:object`) % base.objects.length]] : base.objects;
    const adv = { ...base, students: onScene(base.students), objects: onScene(hubObjects) };
    const label = `${tx(S.stageShort[sc.phase])} · ${fmt(tx(S.stepOf), { n: ustate.visited.length + 1 })}`;
    return (
      <Suspense fallback={<div className="ts-loading" />}>
        <AdventureScreen key={`${cur.code}-${ustate.visited.length}-${ustate.session}`} adv={adv} save={save} update={update} registerBack={registerBack}
          scenario={{
            rand: scenarioRand(ustate.seed, cur.code, ustate.visited.length), label, flags: scenarioFlags(ustate), hub: cur.code === U.entry,
            // the hub never shows a "Start playing" card: it opens in play (after the opening / next-morning beat)
            autoStart: cur.code === U.entry || autoStart,
            restore: ustate.scene && ustate.scene.code === cur.code && ustate.scene.visit === ustate.visited.length ? ustate.scene.snap : undefined,
            onSnapshot: (snap) => setU((s) => (s.inSession ? { ...s, scene: { code: cur.code, visit: s.visited.length, snap } } : s)),
            eyebrow: `${fmt(tx(S.sessionN), { n: ustate.session })} · ${tx(S.stageShort[sc.phase])}`, phaseIndex: PHASE_ORDER.indexOf(sc.phase),
            onLook: (id) => { if (U.students.some((x) => x.id === id)) setU((s) => ((s.read ?? []).includes(id) ? s : { ...s, read: [...(s.read ?? []), id] })); },
            onDone: (sim) => onScenarioDone(cur, sim),
          }}
          onExit={onExit} onReplay={() => {}} onPass={onPass} onOpen={() => {}} />
      </Suspense>
    );
  }

  if (phase === 'opening') {
    return <OpeningFilm universe={U} still={still} onDone={(skipped) => { track('scenario_enter', { scenario: 'opening', skipped }); begin(false, { auto: true }); }} />;
  }
  if (phase === 'morning') {
    const M = nextMorning();
    const need = M.needs.find((n) => ustate.unresolved.includes(n.need));
    const last = ustate.history[ustate.history.length - 1];
    const line = need ? need.line : (last && M.endings[last.ending]) || M.fallback;
    return <NextMorningFilm line={line} highlight={need?.highlight} highlightName={U.students.find((st) => st.id === need?.highlight)?.name} still={still} onDone={() => { setAutoStart(true); setPhase('play'); window.scrollTo(0, 0); }} />;
  }
  if (phase === 'ending' && closing) {
    return <EndingFilm key={extra?.id ?? closing.ending.id} ending={extra ?? closing.ending} order={closing.order} eligible={closing.eligible} still={still}
      onDone={() => { if (!extra) sfx.play('badge'); setExtra(null); setPhase('closing'); window.scrollTo(0, 0); }} />;
  }

  let dock: React.ReactNode = null;
  if (phase === 'card') {
    dock = (
      <div className="t-stack--3">
        <div className="ts-uni-card">
          <span className="t-mission__tag">{fmt(tx(S.sessionN), { n: ustate.session })}</span>
          <h2 className="t-mission__title">{tx(S.universeName)}</h2>
          <p className="t-mission__meta">{tx(S.sessionMeta)}</p>
        </div>
        {ustate.inSession ? (
          <>
            <p className="ts-hint">{fmt(tx(S.resumeAt), { n: ustate.visited.length + 1 })}</p>
            <button type="button" className="t-btn t-btn--block ts-session__resume" onClick={() => begin(true)}>{tx(S.resume)}</button>
            <button type="button" className="t-btn t-btn--ghost t-btn--block ts-session__new" onClick={() => begin(false)}>{tx(S.startOver)}</button>
          </>
        ) : (
          <button type="button" className="t-btn t-btn--block ts-session__start" onClick={() => begin(false)}>{tx(S.startPlaying)}</button>
        )}
        <button type="button" className="ts-link ts-session__film" onClick={() => setPhase('opening')}>{tx(S.watchFilm)}</button>
      </div>
    );
  } else if (phase === 'closing' && closing) {
    const e = closing.ending;
    const l01 = U.scenarios.find((s) => s.code === U.entry);
    const carries = e.followUp ?? S.carries[e.id];
    // END-D plays first, but a peer-help day (END-C) is offered too (otherwise it would almost never be seen)
    const also = e.id === 'END-D' && closing.eligible.includes('END-C') ? U.endings.find((x) => x.id === 'END-C') : undefined;
    dock = (
      <div className="t-stack--3 ts-closing">
        <div className="t-card t-card--raised t-stack--3 ts-endcard" data-ending={e.id}>
          {/* the ending plate as a header band, the seal on the seam (mock 08) */}
          <div className="ps-seal" aria-hidden="true"><Icon name={ENDING_ICON[e.id] ?? 'certificate'} size={30} /></div>
          <span className="t-eyebrow">{fmt(tx(S.sessionComplete), { n: closing.session })}</span>
          <h2 className="ts-h-lg ts-endcard__title">{tx(e.title)}</h2>
          <div className="ps-stats" data-stats="1">
            <div className="ps-stat ts-endcard__xp" data-xp={closing.xp}><b>+{closing.xp}</b><span>{tx(S.xpEarned)}</span></div>
            <div className="ps-stat" data-read={closing.read}><b>{closing.read}/{U.students.length}</b><span>{tx(S.studentsRead)}</span></div>
            <div className="ps-stat" data-tools={closing.tools.length}><b>{closing.tools.length}</b><span>{tx(S.toolsFoundStat)}</span></div>
          </div>
          {carries && <p className="ts-endcard__carries"><b>{tx(S.carriesForward)}: </b>{tx(carries)}</p>}
          <div className="ts-endcard__tools">
            <h3>{tx(S.toolsDiscovered)}</h3>
            {closing.tools.length
              ? <div className="t-stack">{closing.tools.map((id) => { const r = resource(id); return r ? <ResourceCard key={id} r={r} compact /> : null; })}</div>
              : <p className="ts-hint">{tx(S.noNewTools)}</p>}
          </div>
          <div className="ts-end__actions">
            <button type="button" className="t-btn t-btn--block ts-end__new" onClick={() => begin(false, { auto: true })}>{tx(S.playNewSession)}</button>
            <button type="button" className="t-btn t-btn--ghost t-btn--block ts-end__replay" onClick={() => begin(false, { seed: closing.seed, auto: true })}>{tx(S.replaySession)}</button>
            <p className="ts-hint">{tx(S.replaySame)}</p>
          </div>
        </div>
        {also && (
          <div className="t-card t-card--inset ts-endcard__also" data-also={also.id}>
            <span className="t-eyebrow">{tx(S.alsoToday)}</span>
            <strong>{tx(also.title)}</strong>
            {also.followUp && <p className="ts-hint">{tx(also.followUp)}</p>}
            <button type="button" className="t-btn t-btn--ghost ts-end__also" onClick={() => { setExtra(also); setPhase('ending'); }}>{tx(S.watchAlso)}</button>
          </div>
        )}
        {closing.gained > 0 && <button type="button" className="t-pass-btn ts-passline" onClick={onPass}>▲ {fmt(tx(S.passGained), { n: closing.gained })}</button>}
        <h3>{tx(S.yourPath)}</h3>
        <div className="ts-path">
          {closing.path.map((c, i) => {
            const s = scenarioByCode(U, c);
            return (
              <span key={c + i} className="ts-path__item">
                {i > 0 && <i className="ts-path__arrow" aria-hidden="true">›</i>}
                <span className={'ts-path__chip' + (s?.kind === 'random' ? ' is-assist' : '')} data-code={c}>{s ? tx(s.title) : c}</span>
              </span>
            );
          })}
        </div>
        <h3>{tx(S.yourStudents)}</h3>
        <StudentNotes universe={U} students={ustate.students} />
        <p className="ts-hint">{tx(S.xpNote)}</p>
        {!share
          ? <button type="button" className="t-btn t-btn--ghost t-btn--block ts-adv__share" onClick={() => setShare(true)}>{tx(S.shareOptional)}</button>
          : l01 && <CommunityPanel adv={scenarioAdventure(l01, ustate)} shareText={fmt(tx(S.sessionShare), { e: tx(e.title) })}
              onShared={() => update((s) => markShared(s, 'session-' + closing.session, getTermPass().stages.length).save)} />}
        <div className="ts-row ts-closing__actions">
          <button type="button" className="t-btn t-btn--ghost ts-session__campus" onClick={onExit}>{tx(S.toCampus)}</button>
        </div>
      </div>
    );
  }

  const phaseIdx = PHASE_ORDER.indexOf(ustate.phase);
  return (
    <main className="ts-adv is-untimed is-universe ts-session" data-phase={phase}>
      <div className="ts-adv__bar">
        <ol className="t-rail" aria-label={tx(S.steps)}>
          {PHASE_ORDER.map((p, i) => (
            <li key={p} className={phase === 'closing' || i < phaseIdx ? 'is-done' : i === phaseIdx && ustate.inSession ? 'is-now' : ''}>{tx(S.stageShort[p])}</li>
          ))}
        </ol>
        <div className="ts-adv__top">
          <button type="button" className="t-btn t-btn--icon ts-leave" onClick={onExit} aria-label={tx(S.back)}><span className="ts-chev" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M10.5 2.5 5 8l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></span></button>
          <div className="ts-adv__heading">
            <div className="t-eyebrow ts-on-dark-eyebrow">{fmt(tx(S.sessionN), { n: closing && phase === 'closing' ? closing.session : ustate.session })}</div>
            <h1 className="ts-adv__title">{tx(S.universeName)}</h1>
          </div>
        </div>
      </div>
      {/* premium: the painted plate; on the end card it is the ending's frame, a header band with the seal on the seam (mock 08) */}
      <div className={'ts-scene ps-scene' + (phase === 'closing' ? ' is-task ps-endband' : '')}>
        <PaintedScene camera={phase === 'closing' && closing ? ENDING_CAMERA[closing.ending.id]?.() : undefined} drift={phase !== 'closing'} label={tx(S.universeName)} />
      </div>
      <div className="ts-dock">{dock}</div>
    </main>
  );
}
