/**
 * One mission (Alef proposal): opening film → mission card → interactive
 * classroom (investigate students, objects open events or the puzzle) →
 * milestone ending → closing narration → continue / replay / save & exit.
 * Timed adventures (Adventure.timed !== false) keep the lesson clock and
 * the schedule. Back pauses (no penalty); the run resumes later.
 * Lazy-loaded chunk.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { sfx } from '../../audio/sfx';
import { ambience } from '../../audio/ambience';
import { ENABLE_CUSTOMISATION, adventure, getShop, getTermPass, resource, shopItem } from '../content';
import { DECOR_SLOTS, DECOR_SLOT_POS, type PowerupId } from '../dev/shopFixture';
import {
  band, choose, createSim, resolveOutcomeId, findEvent, findStudent, isLessonOver, liveEvents, peek, pickBadge,
  runToNext, teaserEntry, unresolvedEvents, type ChoiceResult, type SimState,
} from '../engine/sim';
import {
  activeTargets, awardXp, drawPool, earnedBadges, isPoolEvent, liveOn, liveTargets, milestoneReached, opensPuzzle, unlockFlags, eligibleEndings, cluesReady, cluesRevealed, offeredChoices, profileOf, resolveEnding, revealClue, seeded, startEncounter, triggerEvent, type Rand,
} from '../engine/mission';
import { markShared, recordCompletion, type GameSave } from '../engine/save';
import {
  POWERUPS, REWIND_DWELL_MS, applicable, canUse, consume, owned, parentCallTargets, rewind, secondLook, type PowerupPhase,
} from '../engine/powerups';
import { S, fmt } from '../strings';
import { ResourceCard, ToolStatus, gradeOf, missionLine, mondayText, reducedMotion, useToast } from '../ui';
import { ClassScene, SCENE_LABELS, type Mood } from '../components/ClassScene';
import { haptic } from '../haptics';
import { PaintedScene, Portrait, cameraOn, plate, toPx } from '../components/PaintedScene';
import { Icon } from '../icons';
import { CommunityPanel, useShareText } from '../components/CommunityPanel';
import { PathChips } from '../components/PathChips';
import { InteractionView } from '../components/Interactions';
import { interactionOf } from '../engine/interactions';
import { shuffleKeyed } from '../engine/universe';
import { track } from '../analytics';
import { StudentRows } from '../components/StudentRows';
import type { Adventure, ClassEvent, Ending, Outcome } from '../types';
import type { Text } from '../../i18n/types';

const PuzzleBoard = lazy(() => import('../components/PuzzleBoard'));

type Phase = 'film' | 'mission' | 'explore' | 'result' | 'puzzle' | 'ending' | 'closing';

const KIND_CHIP: Record<ClassEvent['kind'], string> = {
  'needs-help': 't-chip--poor', 'early-finisher': 't-chip--good', 'low-participation': 't-chip--insight', 'new-event': '', unexpected: 't-chip--mixed',
};
const TONE_CARD: Record<Outcome['tone'], string> = { good: 't-card--good', mixed: 't-card--mixed', poor: 't-card--poor', insight: 't-card--insight' };
const PU_CLASS: Record<PowerupId, string> = { rewind: 't-powerup--rewind', 'second-look': 't-powerup--look', 'parent-call': 't-powerup--parent' };

const clueKind = (id: string): 'notebook' | 'tablet' | 'bubble' | 'evidence' =>
  /notebook|page/.test(id) ? 'notebook' : /tablet|screen/.test(id) ? 'tablet' : /bubble|say|neighbour/.test(id) ? 'bubble' : 'evidence';
/** "Sara: Sara is stuck…" → "Sara is stuck…" (cue rows already name the student). */
const withoutSpeaker = (s: string) => s.replace(/^[^:：\n]{1,24}[:：]\s*/, '');
type Box = { l: number; r: number; t: number; b: number };
const CLUE_GLYPH = { notebook: '✎', tablet: '▣', bubble: '❝', evidence: '∴' } as const;
const CLUE_ICON = { notebook: 'page', tablet: 'tablet', bubble: 'speech', evidence: 'beaker' } as const;
/** Detective evidence in order: what they wrote, what they said, a new situation (mock 04). */
const EVIDENCE_ICONS = ['page', 'speech', 'beaker'];

/** Object hotspots in the premium set (icons.tsx). */
const OBJ_ICON: Record<string, string> = { board: 'board', laptop: 'laptop', bookshelf: 'books', window: 'window', beaker: 'beaker' };

/** Investigation XP and first-tool XP (proposal: 30 / 50; puzzle XP comes from the puzzle data). */
const XP_TOOL = 50;

/** Pause/resume: an unfinished run lives on this device (no penalty, no expiry). */
interface SavedRun { v: 1; sim: SimState; used: PowerupId[]; solved: boolean; minutes: number; active?: string | null }
const runKey = (id: string) => 'toki:teacher:run:' + id;
function loadRun(id: string): SavedRun | null {
  try { const r = JSON.parse(window.localStorage.getItem(runKey(id)) || 'null'); return r && r.v === 1 && r.sim ? r : null; } catch { return null; }
}
function storeRun(id: string, r: SavedRun | null) {
  try { if (r) window.localStorage.setItem(runKey(id), JSON.stringify(r)); else window.localStorage.removeItem(runKey(id)); } catch { /* ignore */ }
}
/** ?seed=N makes the weighted picks reproducible (tests, QA). */
function makeRand(): Rand {
  try { const s = new URLSearchParams(window.location.search).get('seed'); if (s) return seeded(Number(s) || 1); } catch { /* ignore */ }
  return Math.random;
}

/** Universe session: this screen plays one Scenario (Adventure-shaped) and reports back. */
export interface ScenarioMode {
  rand: Rand;
  /** Phase label for the card, e.g. "Launch". */
  label: string;
  /** Session flags the scenario starts with. */
  flags: Record<string, boolean>;
  /** Header line, e.g. "Session 2 · Launch". */
  eyebrow: string;
  /** The stage name after the eyebrow (dropped under 360 px, the rail already says it). */
  stage?: string;
  /** Entry hub: hotspots in any order, objects optional. Other scenarios: events in order. */
  hub: boolean;
  /** 0 launch · 1 facilitate · 2 extend (the rail). */
  phaseIndex: number;
  /** Start in play (the opening's last frame becomes this scene, no card). */
  autoStart?: boolean;
  /** Exact place to restore (clues, choices, open event), from the universe save. */
  restore?: unknown;
  /** Every change of the scene's state, so the session can save it (QA M2). */
  onSnapshot?: (snap: unknown) => void;
  /** A student (or object) was tapped to look closer. */
  onLook?: (id: string) => void;
  /** Session seed + scenario code: the options' shuffle key (with the event id). */
  shuffleKey?: string;
  onDone: (sim: SimState) => void;
}

interface Props {
  scenario?: ScenarioMode;
  adv: Adventure;
  save: GameSave;
  update: (fn: (s: GameSave) => GameSave) => void;
  registerBack: (fn: (() => boolean) | null) => void;
  onExit: () => void;
  onReplay: () => void;
  onPass: () => void;
  onOpen: (id: string) => void;
}

export default function AdventureScreen({ scenario, adv: baseAdv, save, update, registerBack, onExit, onReplay, onPass, onOpen }: Props) {
  const { tx, lang } = useLocale();
  const toast = useToast();
  const stages = getTermPass().stages.length;
  const untimed = baseAdv.timed === false;
  const rand = useRef<Rand>(scenario?.rand ?? makeRand());
  const restoreRun = (r: unknown): SavedRun | null => (r && typeof r === 'object' && (r as SavedRun).v === 1 && (r as SavedRun).sim ? (r as SavedRun) : null);
  const saved = useRef<SavedRun | null>(scenario ? restoreRun(scenario.restore) : loadRun(baseAdv.id));
  const restoring = !!(scenario && saved.current);
  const [adv] = useState<Adventure>(baseAdv);
  const hasFilm = !!baseAdv.film?.length;
  const [phase, setPhase] = useState<Phase>(restoring || scenario?.autoStart ? 'explore' : hasFilm ? 'film' : 'mission');
  const [shot, setShot] = useState(0);
  const [sim, setSim] = useState<SimState>(() => (restoring ? saved.current!.sim : createSim(baseAdv, scenario ? scenario.flags : save.flags)));
  const [history, setHistory] = useState<SimState[]>([]);
  const [active, setActive] = useState<string | null>(restoring ? saved.current!.active ?? null : null);
  const [last, setLast] = useState<(ChoiceResult & { event: string; choice: number; isNew: boolean; at: number }) | null>(null);
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  const [done, setDone] = useState<{ badge: string; badges: string[]; gained: number; ending?: Ending; xp: number } | null>(null);
  const pendingPuzzle = useRef<{ ev: ClassEvent; i: number } | null>(null);
  const puzzleBase = useRef<SimState | null>(null);
  const hasSchedule = baseAdv.schedule.length > 0;
  const [used, setUsed] = useState<PowerupId[]>([]);
  const [solved, setSolved] = useState(false);
  const [homeLine, setHomeLine] = useState<string | null>(null);
  const [share, setShare] = useState(false);
  const [, setTick] = useState(0);
  const toolkitAtStart = useRef(save.toolkit);
  const panel = useRef<HTMLDivElement>(null);
  const shareText = useShareText(adv, sim.path, sim.found);
  const replaying = (save.runs[adv.id] ?? 0) > 0;

  const goStep = (i: number) => { setStep(i); setSeen((s) => (s.includes(i) ? s : [...s, i])); };
  const scrollPanel = () => window.setTimeout(() => {
    try { panel.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch { /* ignore */ }
  }, 30);

  useEffect(() => { ambience.set('class-working'); }, []);
  useEffect(() => {
    if (phase !== 'result' || !last) return;
    const id = window.setTimeout(() => setTick((n) => n + 1), REWIND_DWELL_MS + 30);
    return () => window.clearTimeout(id);
  }, [phase, last]);

  /* ---------- pause / resume (no penalty) ---------- */
  const inPlay = phase === 'explore' || phase === 'result' || phase === 'puzzle';
  const snapshot = useRef<SavedRun | null>(null);
  snapshot.current = (inPlay || phase === 'ending') ? { v: 1, sim, used, solved, minutes: adv.lessonMinutes - baseAdv.lessonMinutes, active } : null;
  useEffect(() => {
    if (!snapshot.current) return;
    if (scenario) scenario.onSnapshot?.(snapshot.current); else storeRun(adv.id, snapshot.current);
  }, [sim, used, solved, phase, active]); // eslint-disable-line react-hooks/exhaustive-deps
  const pauseAndExit = () => {
    if (snapshot.current) { if (scenario) scenario.onSnapshot?.(snapshot.current); else storeRun(adv.id, snapshot.current); toast(tx(S.pausedToast)); }
    onExit();
  };
  // Back inside a lesson: close an open event first; then "Leave lesson? Your place is saved" (press again to leave).
  const leaveArmed = useRef(0);
  const askLeave = () => {
    if (!inPlay || Date.now() - leaveArmed.current < 3000) { leaveArmed.current = 0; pauseAndExit(); return; }
    leaveArmed.current = Date.now();
    toast(tx(S.leaveConfirm));
  };
  useEffect(() => {
    registerBack(() => {
      if (active && phase === 'explore') { setActive(null); return true; }
      askLeave();
      return true;
    });
    return () => registerBack(null);
  });
  const resume = () => {
    const r = saved.current;
    if (!r) return;
    setSim(r.sim);
    setUsed(r.used ?? []);
    setSolved(!!r.solved);
    setPhase('explore');
    goStep(1);
  };

  /* ---------- lesson ---------- */
  const startPlay = () => {
    sfx.play('step');
    track('scenario_enter', { scenario: (baseAdv as Adventure & { code?: string }).code ?? adv.id });
    storeRun(adv.id, null);
    saved.current = null;
    setPhase('explore');
    goStep(1);
  };

  const autoStarted = useRef(false);
  useEffect(() => {
    if (restoring) { autoStarted.current = true; goStep(1); return; }
    if (scenario?.autoStart && !autoStarted.current) { autoStarted.current = true; startPlay(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = (s: SimState, ending?: Ending) => {
    const final = untimed ? s : { ...s, t: adv.lessonMinutes };
    setSim(final);
    // Badges: union of the ending's badge, the puzzle's badge (if solved) and the first matching rule.
    const badges = earnedBadges(adv, final, ending, pickBadge(adv, final)?.id);
    const primary = badges[0] ?? '';
    let gained = 0;
    update((cur) => {
      const r = recordCompletion(cur, adv, final, primary, stages, used.length > 0, ending?.opens ?? [], badges);
      gained = r.stagesGained;
      return r.save;
    });
    storeRun(adv.id, null);
    setDone({ badge: primary, badges, gained, ending, xp: final.xp ?? 0 });
    setActive(null);
    setPhase('closing');
    goStep(5);
    void ambience.shot('bell', 0.7);
    sfx.play('badge');
    scrollPanel();
  };

  const toEnding = (s: SimState) => {
    const { primary } = resolveEnding(adv, s.flags);
    if (!primary && !untimed) { finish(s); return; }
    setSim(s);
    setActive(null);
    setPhase('ending');
    goStep(5);
    scrollPanel();
  };

  /** Open an encounter: queue it (so it is "live"), pick its evidence profile once. Board/bookshelf taps also draw a pool event. */
  const openEvent = (ev: ClassEvent) => {
    sfx.play('tap');
    const isDrawObject = untimed && hasSchedule && adv.objects.some((o) => o.id === ev.on) && !(adv.puzzle && ev.choices.some((c) => resolvesTo(c) === adv.puzzle!.id));
    setSim((cur) => {
      let n = cur.queue.some((q) => q.event === ev.id) ? cur : { ...cur, queue: [...cur.queue, { event: ev.id, at: cur.t }] };
      n = startEncounter(n, ev, rand.current);
      if (isDrawObject && !isPoolEvent(adv, ev)) n = drawPool(n, adv, rand.current).sim;
      return n;
    });
    setActive(ev.id);
    setPhase('explore');
    goStep(2);
    scrollPanel();
  };

  const clue = (ev: ClassEvent, clueId: string) => {
    sfx.play('discover');
    haptic.tap();
    track('evidence_reveal', { event: ev.id, clue: clueId });
    setSim((cur) => {
      let n = revealClue(cur, ev.id, clueId);
      if (cluesReady(n, ev) && !cluesReady(cur, ev)) n = awardXp(n, `${adv.id}:inv:${ev.id}`, 0, save.rewarded);
      return n;
    });
  };

  /** Resolve a choice. A student encounter that resolves draws one pool event (content contract §3). */
  const resolveChoice = (base: SimState, ev: ClassEvent, i: number) => {
    setHistory((h) => [...h, base]);
    const r = choose(base, adv, ev.id, i, save.rewarded);
    const isNew = !!r.discovered && !toolkitAtStart.current.includes(r.discovered) && !base.found.includes(r.discovered);
    track('choice_commit', { event: ev.id, choice: i, outcome: r.outcome.id });
    haptic.decide();
    if (isNew) window.setTimeout(() => haptic.success(), 1200);
    if (isNew && r.discovered) track('tool_discovered', { tool: r.discovered, event: ev.id });
    let n = r.sim;
    if (isNew && r.discovered) n = awardXp(n, `tool:${r.discovered}`, XP_TOOL, save.rewarded);
    if (untimed && hasSchedule && adv.students.some((st) => st.id === ev.on) && !isPoolEvent(adv, ev)) n = drawPool(n, adv, rand.current).sim;
    setSim(n);
    setLast({ ...r, sim: n, event: ev.id, choice: i, isNew, at: Date.now() });
    setActive(null);
    setPhase('result');
    goStep(3);
    if (r.discovered) {
      const res = resource(r.discovered);
      if (res) {
        if (isNew) { sfx.play('discover'); toast(fmt(tx(S.resourceToast), { r: tx(res.title) })); }
        else toast(fmt(tx(S.alreadyInToolkit), { r: tx(res.title) }));
      }
    } else sfx.play(r.outcome.tone === 'good' ? 'correct' : 'step');
    scrollPanel();
  };
  const resolvesTo = (c: ClassEvent['choices'][number]) => (typeof c.outcome === 'string' ? c.outcome : resolveOutcomeId(c, sim.flags));

  const pick = (ev: ClassEvent, i: number) => {
    // A choice whose outcome id equals puzzle.id opens the puzzle first; the outcome shows after it.
    if (adv.puzzle && opensPuzzle(adv, resolvesTo(ev.choices[i])) && !solved) {
      pendingPuzzle.current = { ev, i };
      setActive(null);
      setPhase('puzzle');
      goStep(4);
      return;
    }
    resolveChoice(sim, ev, i);
  };

  const backToClass = () => {
    if (!untimed && isLessonOver(sim, adv)) { toEnding(sim); return; }
    setPhase('explore');
    setLast(null);
    goStep(1);
  };

  const letRun = () => {
    const n = runToNext(sim, adv);
    if (isLessonOver(n, adv) && liveEvents(n).length === 0) { toEnding(n); return; }
    setSim(n);
  };

  const tapTarget = (id: string) => {
    if (phase !== 'explore' || active) return;
    track('hotspot_tap', { target: id });
    haptic.tap();
    scenario?.onLook?.(id);
    if (untimed && hasSchedule) {
      const firstOpen = liveTargets(sim, adv)[0];
      const ev = scenario && !scenario.hub && id !== firstOpen ? undefined : liveOn(sim, adv, id)[0];
      if (ev) { openEvent(ev); return; }
      if (adv.puzzle && id === adv.puzzle.id && !solved && !adv.events.some((e) => e.on === id && !sim.done.includes(e.id))) { sfx.play('tap'); setPhase('puzzle'); goStep(4); return; }
    } else if (untimed) {
      if (adv.puzzle && id === adv.puzzle.id && !solved) { sfx.play('tap'); setPhase('puzzle'); goStep(4); return; }
      const ev = triggerEvent(sim, adv, rand.current, id);
      if (ev) { openEvent(ev); return; }
    } else {
      const ev = liveEvents(sim).map((e) => findEvent(adv, e)!).find((e) => e.on === id);
      if (ev) { openEvent(ev); return; }
    }
    const stu = findStudent(adv, id);
    if (stu) {
      const p = peek(sim, adv, id);
      if (p.seen && stu.peek) { setSim(p.sim); toast(tx(stu.peek.text)); sfx.play('discover'); return; }
      toast(tx(stu.idle));
      return;
    }
    const obj = adv.objects.find((o) => o.id === id);
    if (obj) toast(adv.puzzle && obj.id === adv.puzzle.id && solved ? tx(S.puzzleDoneIdle) : tx(obj.idle));
  };

  const puzzleSolved = () => {
    if (!adv.puzzle) return;
    const p = adv.puzzle;
    setSolved(true);
    const withPuzzle = awardXp({ ...sim, flags: { ...sim.flags, ['puzzle:' + p.id]: true } }, `${adv.id}:puzzle:${p.id}`, p.xp, save.rewarded);
    setSim(withPuzzle);
    sfx.play('badge');
    const b = adv.badges.find((x) => x.id === p.badge);
    if (b) toast(fmt(tx(S.badgeToast), { b: tx(b.title) }));
    puzzleBase.current = withPuzzle;
  };
  /** Leaving the puzzle: if a choice opened it and it was solved, its outcome shows now. */
  const closePuzzle = () => {
    const pend = pendingPuzzle.current;
    pendingPuzzle.current = null;
    if (pend && puzzleBase.current) { const base = puzzleBase.current; puzzleBase.current = null; resolveChoice(base, pend.ev, pend.i); return; }
    puzzleBase.current = null;
    setPhase('explore');
    goStep(1);
  };

  /* ---------- power-ups (customisation; one use each per mission) ---------- */
  const puPhase: PowerupPhase = phase === 'mission' ? 'watch' : phase === 'explore' ? 'sim' : phase === 'result' ? 'result' : 'other';
  const puCtx = { phase: puPhase, sim, adv, history, activeEvent: active, resultShownMs: last ? Date.now() - last.at : 0 };
  const usePowerup = (id: PowerupId) => {
    if (!canUse(save, used, id) || !applicable(id, puCtx)) return;
    switch (id) {
      case 'parent-call': {
        const s0 = parentCallTargets(adv)[0];
        if (!s0?.homeNote) return;
        setHomeLine(`${tx(s0.name)}: ${tx(s0.homeNote)}`);
        break;
      }
      case 'second-look': {
        const r = secondLook(sim, adv);
        if (!r) return;
        setSim(r.sim);
        toast(tx(r.text));
        break;
      }
      case 'rewind': {
        const r = rewind(history, sim);
        if (!r || !last) return;
        toast(fmt(tx(S.rewound), { o: tx(last.outcome.title) }));
        setSim(r.sim);
        setHistory(r.history);
        setLast(null);
        setActive(last.event);
        setPhase('explore');
        break;
      }
    }
    sfx.play('discover');
    setUsed((u) => [...u, id]);
    update((s) => consume(s, id));
  };
  const trayIds = ENABLE_CUSTOMISATION
    ? POWERUPS.filter((id) => (owned(save, id) > 0 || used.includes(id))
      && (id !== 'parent-call' || parentCallTargets(adv).length > 0))
    : [];
  const tray = trayIds.length > 0 && puPhase !== 'other' ? (
    <div className="t-powerup-tray ts-tray" role="group" aria-label={tx(S.powerups)}>
      <span className="t-powerup-tray__label">{tx(S.powerups)}</span>
      {trayIds.map((id) => {
        const item = getShop().find((x) => x.powerup === id);
        if (!item) return null;
        const n = owned(save, id);
        const isUsed = used.includes(id);
        const ok = canUse(save, used, id) && applicable(id, puCtx);
        return (
          <button key={id} type="button" className={`t-powerup ${PU_CLASS[id]}` + (isUsed ? ' is-used' : '')} data-pu={id} disabled={!ok}
            onClick={() => usePowerup(id)} aria-label={tx(item.name) + (isUsed ? ` · ${tx(S.usedThisLesson)}` : ` · ${fmt(tx(S.held), { n })}`)}
            title={item.what ? tx(item.what) : undefined}>
            <b>{isUsed ? '✓' : item.icon}</b>
            {!isUsed && <span className="t-powerup__count">{n}</span>}
          </button>
        );
      })}
    </div>
  ) : null;

  /* ---------- render pieces ---------- */
  const pulsing = phase === 'explore'
    ? (untimed
      ? (hasSchedule
        ? (scenario && !scenario.hub ? liveTargets(sim, adv).slice(0, 1) : liveTargets(sim, adv))
        : [...activeTargets(sim, adv), ...(adv.puzzle && !solved ? [adv.puzzle.id] : [])])
      : liveEvents(sim).map((e) => findEvent(adv, e)!.on))
    : [];
  /** "Sara: Sara is stuck…" → "Sara is stuck…": no prefix when the line already names them (EN or AR word order). */
  const withSpeaker = (name: string, line: string) =>
    !name || line.toLowerCase().includes(name.toLowerCase()) ? line : `${name}: ${line}`;
  const whoName = (on: string) => {
    const s = findStudent(adv, on);
    if (s) return tx(s.name);
    const o = adv.objects.find((x) => x.id === on);
    return o ? tx(o.label) : on;
  };
  const activeOn = active ? findEvent(adv, active)?.on : undefined;
  const showPins = phase === 'explore' || phase === 'result';
  const dim = !showPins && phase !== 'closing' && phase !== 'mission' && phase !== 'film';
  const decor = ENABLE_CUSTOMISATION ? DECOR_SLOTS
    .map((slot) => ({ slot, item: save.placed[slot] ? shopItem(save.placed[slot]) : undefined, pos: DECOR_SLOT_POS[slot] }))
    .filter((d) => d.item && d.pos) : [];
  const minsLeft = Math.max(0, adv.lessonMinutes - sim.t);
  const metCount = adv.students.filter((st) => adv.events.some((e) => e.on === st.id && (sim.done.includes(e.id) || !!sim.profiles?.[e.id]))).length;
  const endingNow = untimed && milestoneReached(sim, adv) ? resolveEnding(adv, sim.flags).primary : undefined;
  /** Scenario milestone: every student hotspot event resolved (no student hotspots: every hotspot). */
  const studentHot = adv.schedule.filter((q) => adv.students.some((st) => st.id === findEvent(adv, q.event)?.on));
  const scenarioComplete = scenario && !scenario.hub
    ? liveTargets(sim, adv).length === 0
    : (studentHot.length ? studentHot : adv.schedule).every((q) => sim.done.includes(q.event)) && adv.students.every((st) => liveOn(sim, adv, st.id).length === 0);
  const film = adv.film ?? [];

  /**
   * R4-02: the header floating on the art (title + eyebrow, back, bell) is measured, in scene
   * coordinates + 4 px, and every tag placement must clear it. Re-measured whenever the header or
   * the scene resizes (a different title is a different height).
   */
  const advRef = useRef<HTMLElement>(null);
  const [hdr, setHdr] = useState<Box[]>([]);
  useEffect(() => {
    const root = advRef.current;
    if (!root || !scenario) return;
    const measure = () => {
      const sc = root.querySelector('.ts-scene');
      if (!sc) return;
      const s = sc.getBoundingClientRect();
      const boxes = ['.ts-adv__heading', '.ts-leave', '.ts-adv__clock'].flatMap((sel) => {
        const e = root.querySelector(sel);
        const r = e && e.getBoundingClientRect();
        return r && r.width ? [{ l: Math.round(r.left - s.left - 4), r: Math.round(r.right - s.left + 4), t: Math.round(r.top - s.top - 4), b: Math.round(r.bottom - s.top + 4) }] : [];
      });
      setHdr((prev) => (JSON.stringify(prev) === JSON.stringify(boxes) ? prev : boxes));
    };
    measure();
    const RO = (window as unknown as { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    const MO = (window as unknown as { MutationObserver?: typeof MutationObserver }).MutationObserver;
    const heading = root.querySelector('.ts-adv__heading');
    const cleanups: (() => void)[] = [];
    if (RO) {
      const ro = new RO(measure);
      [heading, root.querySelector('.ts-scene')].forEach((e) => e && ro.observe(e));
      cleanups.push(() => ro.disconnect());
    } else {
      const t = window.setInterval(measure, 500); // iOS 12
      cleanups.push(() => window.clearInterval(t));
    }
    if (MO && heading) { const mo = new MO(measure); mo.observe(heading, { childList: true, characterData: true, subtree: true }); cleanups.push(() => mo.disconnect()); }
    window.addEventListener('resize', measure);
    cleanups.push(() => window.removeEventListener('resize', measure));
    return () => cleanups.forEach((f) => f());
  }, [scenario, phase, lang, adv.id]);

  let panelBody: React.ReactNode = null;
  if (phase === 'film') {
    const sh = film[shot];
    panelBody = (
      <div className="ts-row">
        <button type="button" className="t-btn ts-film__next" onClick={() => { sfx.play('tap'); if (shot < film.length - 1) setShot(shot + 1); else { setPhase('mission'); } }}>
          {shot < film.length - 1 ? tx(S.next) : tx(S.continue)}
        </button>
        <button type="button" className="t-btn t-btn--ghost ts-film__skip" onClick={() => setPhase('mission')}>{tx(S.skipFilm)}</button>
        {sh && <span className="ts-hint ts-film__count"><bdi>{fmt(tx(S.ofN), { i: shot + 1, n: film.length })}</bdi></span>}
      </div>
    );
  } else if (phase === 'mission') {
    panelBody = (
      <div className="t-stack--3 ts-mission-dock">
        {scenario && (
          <div className="ts-uni-card">
            <span className="t-mission__tag">{scenario.label}</span>
            <h2 className="t-mission__title">{tx(adv.title)}</h2>
            <p className="t-mission__meta">{tx(adv.intro[0] ?? adv.meta)}</p>
          </div>
        )}
        {homeLine && <p className="t-card t-card--inset ts-colleague">{homeLine}</p>}
        {saved.current ? (
          <>
            <button type="button" className="t-btn t-btn--block ts-mission__resume" onClick={resume}>{tx(S.resume)}</button>
            <button type="button" className="t-btn t-btn--ghost t-btn--block ts-mission__start" onClick={startPlay}>{tx(S.startOver)}</button>
          </>
        ) : (
          <button type="button" className="t-btn t-btn--block ts-mission__start" onClick={startPlay}>{tx(S.startPlaying)}</button>
        )}
        {hasFilm && !scenario && <button type="button" className="ts-link" onClick={() => { setShot(0); setPhase('film'); }}>{tx(S.watchFilm)}</button>}
      </div>
    );
  } else if (phase === 'explore' && active) {
    const ev = findEvent(adv, active)!;
    const prof = profileOf(sim, ev);
    const revealed = sim.clues?.[ev.id] ?? [];
    const inter = interactionOf(ev);
    const usesClues = !!ev.investigate && (!inter || inter === 'investigate' || inter === 'compare');
    const interDone = !!sim.clues?.[ev.id]?.includes('__done');
    // detective play (DECISIONS.md): in the classroom universe the choices open after the first clue
    const ready = usesClues || !inter || !ev.task ? cluesReady(sim, ev, scenario ? 1 : undefined) : interDone;
    const shownClues = cluesRevealed(sim, ev);
    const profName = prof && shownClues > 0 ? ((prof as { name?: Text }).name ?? S.profileName[prof.id]) : undefined;
    // M-2: the options in a seeded order per encounter (visual = DOM = focus order)
    const offer = shuffleKeyed(offeredChoices(ev, sim.flags), scenario?.shuffleKey ? `${scenario.shuffleKey}:${ev.id}` : `${adv.id}:${ev.id}`);
    panelBody = (
      <div className="t-stack--3">
        <div className="ts-row ts-row--between">
          <span className={`t-chip t-chip--dot ${KIND_CHIP[ev.kind]}`}>{tx(S.kind[ev.kind])}</span>
          {!untimed && <span className="t-chip t-chip--time"><bdi>{fmt(tx(S.minLeft), { n: minsLeft })}</bdi></span>}
        </div>
        <h2 className="ts-h-lg">{withSpeaker(whoName(ev.on), tx(ev.line))}</h2>
        {profName && <p className="ts-profile"><span className="t-chip t-chip--insight" data-profile={prof!.id}>{fmt(tx(S.todayProfile), { p: tx(profName) })}</span></p>}
        <p className="ts-hint">{tx(ev.ask)}</p>
        {ev.investigate && (() => {
          const firstClosed = ev.investigate.clues.find((c) => !revealed.includes(c.id))?.id;
          const need = ev.investigate.minClues ?? (scenario ? 1 : ev.investigate.clues.length);
          return (
            <>
              <div className="ts-clues" role="group" aria-label={tx(S.clues)}>
                {ev.investigate.clues.map((c, ci) => {
                  const open = revealed.includes(c.id);
                  const text = prof?.clues[c.id] ?? c.text;
                  const kind = clueKind(c.id);
                  return (
                    <button key={c.id} type="button" className={`t-clue t-clue--${kind}` + (open ? ' is-open' : c.id === firstClosed ? ' is-next' : '')} data-clue={c.id}
                      aria-expanded={open} aria-label={tx(c.label) + (open ? ': ' + tx(text) : ', ' + tx(S.tapToLook))} onClick={() => !open && clue(ev, c.id)}>
                      <span className="t-clue__inner">
                        {/* premium: a paper evidence card, sealed (dashed amber, "Look") until opened */}
                        <span className="ps-clue__ic" aria-hidden="true"><Icon name={kind === 'evidence' ? EVIDENCE_ICONS[ci % 3] : CLUE_ICON[kind]} size={20} /></span>
                        <span className="t-clue__back" aria-hidden="true">
                          <span className="t-clue__glyph">{CLUE_GLYPH[kind]}</span>
                          <span className="t-clue__label">{tx(c.label)}</span>
                          <span className="t-clue__hint">{c.text && tx(c.text) ? tx(c.text) : tx(S.tapToLook)}</span>
                          <span className="ps-clue__look">{tx(S.lookShort)}<Icon name="next" size={14}/></span>
                        </span>
                        <span className="t-clue__face" aria-hidden="true">
                          <span className="t-clue__label">{tx(c.label)}</span>
                          {open && c.text && text !== c.text && <span className="ps-clue__q">{tx(c.text)}</span>}
                          <span className="t-clue__text">{open ? tx(text) : ''}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="t-clue-progress">
                <bdi>{fmt(tx(S.cluesOf), { a: shownClues, b: ev.investigate.clues.length })}</bdi>
                <span className="t-meter t-meter--pips" aria-hidden="true">{ev.investigate.clues.map((c, i) => <i key={c.id} className={i < shownClues ? 'on' : ''} />)}</span>
              </p>
              {!ready && need - shownClues > 0 && <p className="t-lock-note">{fmt(tx(S.lookMore), { n: need - shownClues })}</p>}
            </>
          );
        })()}
        {inter && !usesClues && ev.task && (
          <InteractionView type={inter} task={ev.task} done={interDone} rand={rand.current}
            onEvidence={(id) => track('evidence_reveal', { event: ev.id, clue: id })}
            onDone={() => setSim((cur) => revealClue(cur, ev.id, '__done'))} />
        )}
        {(
          <div className={'t-stack ts-choices' + (ready ? '' : ' t-choices-locked')}>
            {ev.investigate && <h3 className="ts-h-md">{tx(S.whatNow)}</h3>}
            {offer.map(({ choice: c, index: i }) => (
              <button key={i} type="button" className="t-btn t-btn--choice ts-opt" data-choice={i} disabled={!ready} onClick={() => pick(ev, i)}>
                <span className="ts-opt__txt"><strong>{tx(c.label)}</strong><small>{tx(c.sub)}</small></span>
                {!untimed && <span className="t-chip t-chip--time ts-opt__min"><bdi>{fmt(tx(S.min), { n: c.minutes })}</bdi></span>}
              </button>
            ))}
          </div>
        )}
        <button type="button" className="ts-link ts-encounter__later" onClick={() => setActive(null)}>{tx(S.lookElsewhere)}</button>
      </div>
    );
  } else if (phase === 'explore') {
    if (untimed && scenario) {
      const lookedAt = (id: string) => adv.events.some((e) => e.on === id && sim.done.includes(e.id)) || (adv.puzzle?.id === id && solved);
      // R2-03: the thought and the cues come from this scenario, not from L01
      const thought = adv.thought ?? (scenario.hub ? S.exploreTitle : S.thoughtStage[Math.max(0, scenario.phaseIndex)] ?? S.exploreTitle);
      const live = liveTargets(sim, adv);
      const cueOf = (id: string) => {
        const ev = adv.events.find((e) => e.on === id && live.includes(id) && !sim.done.includes(e.id)) ?? adv.events.find((e) => e.on === id && sim.done.includes(e.id));
        if (ev?.cue) return tx(ev.cue);
        // the hub keeps the designed "what you can see" cue (idle); other scenarios show what this one's event says
        const st = adv.students.find((x) => x.id === id);
        if (scenario.hub) return st?.idle ? tx(st.idle) : '';
        return ev ? withoutSpeaker(tx(ev.line)) : '';
      };
      panelBody = (
        <div className="t-stack--3 ps-panel">
          <div className="ps-mariam">
            <Portrait id="teacher" size={48} className="ps-mariam__av" />
            <div>
              <p className="ps-thought">{tx(thought)}</p>
              <p className="ps-hint">{pulsing.length ? tx(S.exploreHint) : tx(S.exploreDone)}</p>
            </div>
          </div>
          <div className="ps-rows ts-chips">
            {adv.students.map((st) => {
              const looked = lookedAt(st.id);
              const needs = pulsing.includes(st.id);
              const cue = cueOf(st.id);
              // pill: amber Look only where a look is needed, teal Looked into once done, else none (a quiet row)
              const state = needs ? 'needs' : looked ? 'looked' : 'quiet';
              return (
                <button key={st.id} type="button" className={'ps-row' + (looked ? ' is-looked' : '') + (needs ? ' is-new' : '') + (state === 'quiet' ? ' is-quiet' : '')} data-row={st.id} data-state={state} onClick={() => tapTarget(st.id)}>
                  <Portrait id={st.id} size={52} className="ps-row__av" />
                  <span className="ps-row__txt"><b className="ps-row__nm">{tx(st.name)}</b>{cue && <span className="ps-row__cue">{cue}</span>}</span>
                  {state === 'needs' && <span className="ps-pill">{tx(S.lookShort)}</span>}
                  {state === 'looked' && <span className="ps-pill is-done">{tx(S.lookedInto)}</span>}
                </button>
              );
            })}
          </div>
          {adv.objects.length > 0 && (
            <div className="ps-objs">
              {adv.objects.map((o) => (
                <button key={o.id} type="button" className={'ps-obj' + (pulsing.includes(o.id) ? ' is-new' : '')} data-obj={o.id} onClick={() => tapTarget(o.id)} aria-label={tx(o.label)}>
                  <Icon name={OBJ_ICON[o.id] ?? 'look'} size={18} />
                  <span>{S.shortLabel[o.id] ? tx(S.shortLabel[o.id]) : tx(o.label)}</span>
                  {pulsing.includes(o.id) && <i className="ps-dot" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
          {scenarioComplete && (
            <button type="button" className="t-btn t-btn--block ts-scn__continue" onClick={() => { sfx.play('step'); scenario.onDone(sim); }}>{tx(S.continueLesson)}</button>
          )}
        </div>
      );
    } else if (untimed) {
      panelBody = (
        <div className="t-stack--3">
          <h2 className="ts-h-lg">{tx(S.exploreTitle)}</h2>
          <p className="ts-hint">{pulsing.length ? tx(S.exploreHint) : tx(S.exploreDone)}</p>
          <div className="ts-chips">
            {[...adv.students.map((st) => ({ id: st.id, name: tx(st.name) })), ...adv.objects.map((o) => ({ id: o.id, name: tx(o.label) }))].map((x) => {
              const looked = adv.events.some((e) => e.on === x.id && sim.done.includes(e.id)) || (adv.puzzle?.id === x.id && solved);
              return <span key={x.id} className={'t-chip ' + (looked ? 't-chip--good t-chip--dot' : 't-chip--placeholder')}>{x.name} · {looked ? tx(S.lookedInto) : tx(S.isNew)}</span>;
            })}
          </div>
          {scenario && scenarioComplete && (
            <button type="button" className="t-btn t-btn--block ts-scn__continue" onClick={() => { sfx.play('step'); scenario.onDone(sim); }}>{tx(S.continueLesson)}</button>
          )}
          {!scenario && endingNow && (
            <button type="button" className={'t-btn t-btn--block ts-adv__begin' + (pulsing.length ? ' t-btn--ghost' : '')} onClick={() => toEnding(sim)}>{tx(S.beginLesson)}</button>
          )}
        </div>
      );
    } else if (liveEvents(sim).length === 0) {
      panelBody = (
        <div className="t-stack--3">
          <p className="ts-hint">{tx(S.classWorking)}</p>
          <div className="ts-row"><button type="button" className="t-btn ts-adv__run" onClick={() => { sfx.play('tap'); letRun(); }}>{tx(S.letRun)}</button></div>
        </div>
      );
    } else {
      const names = liveEvents(sim).map((e) => whoName(findEvent(adv, e)!.on));
      const who = names.length > 1 ? names.slice(0, -1).join(lang === 'ar' ? '، ' : ', ') + tx(S.or) + names[names.length - 1] : names[0];
      panelBody = (
        <div className="t-stack">
          <h2 className="ts-h-lg">{names.length > 1 ? fmt(tx(S.manyNeedYou), { n: names.length }) : tx(S.oneNeedsYou)}</h2>
          <p className="ts-hint">{fmt(tx(S.tapWho), { who })}</p>
        </div>
      );
    }
  } else if (phase === 'result' && last) {
    const o = last.outcome;
    const res = last.discovered ? resource(last.discovered) : undefined;
    const xpNow = (last.sim.xp ?? 0) - ((history[history.length - 1]?.xp) ?? 0);
    panelBody = (
      <div className={'t-stack--3' + (scenario ? ' ts-after-moment' : '')}>
        <div className={`t-card ${TONE_CARD[o.tone]} ts-result`}>
          <h3>{tx(o.title)}</h3>
          <p className="ts-hint">{tx(o.body)}</p>
          {o.effects.length > 0 && (
            <p className="ts-effects">
              {o.effects.map((fx, i) => {
                const s = findStudent(adv, fx.student);
                const arr = (n?: number) => (!n ? '' : n > 0 ? '↑'.repeat(Math.min(3, n)) : '↓'.repeat(Math.min(3, -n)));
                const parts = [fx.understanding ? `${tx(S.understanding)} ${arr(fx.understanding)}` : '', fx.engagement ? `${tx(S.engagement)} ${arr(fx.engagement)}` : ''].filter(Boolean);
                return parts.length ? <span key={i} className="t-chip">{s ? tx(s.name) : fx.student} · {parts.join(' · ')}</span> : null;
              })}
            </p>
          )}
          {xpNow > 0 && <span className="t-xp"><bdi dir="ltr">+{xpNow}</bdi> {tx(S.xp)}</span>}
        </div>
        {res && last.isNew && (
          <section className="ts-aha" data-tool={res.id} role="status">
            <span className="ts-aha__icon" aria-hidden="true">{res.icon}</span>
            <span className="ts-aha__eyebrow">{tx(S.newTool)} · {tx(S.stage[res.stage])}</span>
            <h3 className="ts-aha__title">{tx(res.title)}</h3>
            <p className="ts-aha__what">{tx(res.what)}</p>
            <p className="ts-aha__monday"><b>{tx(S.tryMonday)}</b> {mondayText(tx(res.monday))}</p>
            <ToolStatus r={res} />
          </section>
        )}
        {last.opened && <p className="ts-hint">{tx(S.opensLater)}</p>}
        <div className="ts-row"><button type="button" className="t-btn ts-adv__back" onClick={() => { sfx.play('tap'); backToClass(); }}>{tx(S.backToClass)}</button></div>
      </div>
    );
  } else if (phase === 'puzzle' && adv.puzzle) {
    panelBody = (
      <Suspense fallback={<div className="ts-loading" />}>
        <PuzzleBoard puzzle={adv.puzzle} solved={solved} onSolved={puzzleSolved}
          badge={adv.badges.find((b) => b.id === adv.puzzle!.badge)} onClose={closePuzzle} />
      </Suspense>
    );
  } else if (phase === 'ending') {
    const { primary, others } = resolveEnding(adv, sim.flags);
    const missed = !untimed ? unresolvedEvents(sim, adv).map((e) => tx(S.kind[findEvent(adv, e)!.kind])) : [];
    panelBody = (
      <div className="t-stack--3">
        <span className="t-chip">{tx(S.milestone)}</span>
        <h2 className="ts-h-lg">{tx(S.whereLanded)}</h2>
        <StudentRows adv={adv} states={sim.students} />
        {missed.length > 0 && <p className="ts-hint">{fmt(tx(S.notReached), { list: missed.join(lang === 'ar' ? '، ' : ', ') })}</p>}
        {primary ? (
          <>
            <button type="button" className="t-card t-card--raised ts-ending ts-ending--primary" data-ending={primary.id} onClick={() => finish(sim, primary)}>
              <span className="t-eyebrow">{tx(S.mostRelevant)}</span>
              <strong className="ts-ending__title">{tx(primary.title)}</strong>
              <span className="ts-hint">{tx(S.endHere)}</span>
            </button>
            {others.length > 0 && <p className="ts-hint">{tx(S.otherEndings)}</p>}
            {others.map((e) => (
              <button key={e.id} type="button" className="t-card ts-ending" data-ending={e.id} onClick={() => finish(sim, e)}>
                <strong className="ts-ending__title">{tx(e.title)}</strong>
              </button>
            ))}
          </>
        ) : (
          <button type="button" className="t-btn" onClick={() => finish(sim)}>{tx(S.continue)}</button>
        )}
        {untimed && <button type="button" className="ts-link" onClick={() => setPhase('explore')}>{tx(S.keepExploring)}</button>}
      </div>
    );
  } else if (phase === 'closing' && done) {
    const b = adv.badges.find((x) => x.id === done.badge) ?? adv.badges[adv.badges.length - 1];
    const teaser = teaserEntry(adv, { ...save.flags, ...sim.flags });
    const endWhy = done.ending ? tx(done.ending.title) : '';
    const flagWhy = tx(S.openedByChoice);
    const opens = [
      ...(done.ending?.opens ?? (adv.unlocks ? [adv.unlocks] : [])).map((id) => ({ id, a: adventure(id), why: endWhy })),
      ...unlockFlags(sim.flags).map((id) => ({ id, a: adventure(id), why: flagWhy })),
    ].filter((o, i, arr) => arr.findIndex((y) => y.id === o.id) === i);
    const otherOpens = eligibleEndings(adv, sim.flags)
      .filter((e) => e.id !== done.ending?.id)
      .flatMap((e) => (e.opens ?? []).map((id) => ({ id, a: adventure(id), why: tx(e.title) })))
      .filter((o, i, arr) => !opens.some((x) => x.id === o.id) && arr.findIndex((y) => y.id === o.id) === i);
    const nextPlayable = opens.find((o) => o.a);
    panelBody = (
      <div className="t-stack--3">
        {done.ending && <h2 className="ts-h-lg" data-ending={done.ending.id}>{tx(done.ending.title)}</h2>}
        {b && (
          <div className="ts-badge">
            <div className="t-medal" aria-hidden="true">{b.icon}</div>
            <h3 className="ts-h-lg">{tx(b.title)}</h3>
            <p className="ts-hint">{tx(b.why)}</p>
          </div>
        )}
        {done.badges.slice(1).map((id) => { const ob = adv.badges.find((q) => q.id === id); return ob ? <p key={id} className="ts-row ts-pbadge" data-badge={id}><span className="t-medal t-medal--sm" aria-hidden="true">{ob.icon}</span><span>{tx(ob.title)}</span></p> : null; })}
        <h3>{tx(S.yourPath)}</h3>
        <PathChips adv={adv} path={sim.path} />
        <h3>{tx(S.toolsFound)}</h3>
        {sim.found.length
          ? <div className="t-stack">{sim.found.map((id) => { const r = resource(id); return r ? <ResourceCard key={id} r={r} compact /> : null; })}</div>
          : <p className="ts-hint">{tx(S.noResources)}</p>}
        {done.xp > 0 && <p className="ts-hint"><span className="t-xp"><bdi dir="ltr">+{done.xp}</bdi> {tx(S.xp)}</span> {tx(S.xpNote)}</p>}
        {ENABLE_CUSTOMISATION && done.gained > 0 && (
          <button type="button" className="t-pass-btn ts-passline" onClick={onPass}>▲ {(done.gained === 1 ? tx(S.passGainedOne) : done.gained === 2 ? tx(S.passGainedTwo) : fmt(tx(S.passGained), { n: done.gained }))}</button>
        )}
        <h3>{tx(S.missionsOpened)}</h3>
        {teaser && <p className="ts-hint">{tx(teaser.text)}</p>}
        <div className="t-stack">
          {[...opens, ...otherOpens].map(({ id, a, why }, i) => (
            <button key={id + i} type="button" className={'t-open-mission' + (i === 0 ? ' t-open-mission--first' : '')} data-open={id}
              onClick={() => (a ? onOpen(id) : toast(fmt(tx(S.missionComing), { id })))}>
              <span className="t-open-mission__num t-num">{a ? String(a.number).padStart(2, '0') : '··'}</span>
              <strong>{a ? tx(a.title) : fmt(tx(S.missionComing), { id })}</strong>
              <small>{why}</small>
            </button>
          ))}
        </div>
        {!share
          ? <button type="button" className="t-btn t-btn--ghost t-btn--block ts-adv__share" onClick={() => { setShare(true); goStep(4); }}>{tx(S.shareOptional)}</button>
          : <CommunityPanel adv={adv} shareText={shareText} onShared={() => {
              let credited = false;
              update((s) => { const r = markShared(s, adv.id, stages); credited = r.credited; return r.save; });
              if (credited) setDone((d) => (d ? { ...d, gained: d.gained + 1 } : d));
            }} />}
        <div className="ts-row ts-closing__actions">
          <button type="button" className="t-btn ts-adv__continue" onClick={() => { sfx.play('tap'); goStep(6); if (nextPlayable) onOpen(nextPlayable.id); else onExit(); }}>{tx(S.continue)}</button>
          <button type="button" className="t-btn t-btn--ghost ts-adv__replay" onClick={onReplay}>{tx(S.replay)}</button>
          <button type="button" className="t-btn t-btn--ghost ts-adv__exit" onClick={onExit}>{tx(S.saveExit)}</button>
        </div>
      </div>
    );
  }

  const showClock = !untimed && (phase === 'explore' || phase === 'result');
  return (
    <main ref={advRef} className={'ts-adv' + (untimed ? ' is-untimed' : '') + (scenario ? ' is-universe' : '')} data-phase={phase}>
      <div className="ts-adv__bar">
        <ol className="t-rail" aria-label={tx(S.steps)}>
          {scenario
            ? (['launch', 'facilitate', 'extend'] as const).map((p, i) => (
              <li key={p} className={i === scenario.phaseIndex ? 'is-now' : i < scenario.phaseIndex ? 'is-done' : ''} aria-current={i === scenario.phaseIndex ? 'step' : undefined}>{tx(S.stageShort[p])}</li>
            ))
            : S.loop6.map((l, i) => (
              <li key={i} className={i === step ? 'is-now' : seen.includes(i) ? 'is-done' : ''} aria-current={i === step ? 'step' : undefined}>{tx(l)}</li>
            ))}
        </ol>
        <div className="ts-adv__top">
          <button type="button" className="t-btn t-btn--icon ts-leave" onClick={askLeave} aria-label={inPlay ? tx(S.pauseExit) : tx(S.back)}>
            <span className="ts-chev" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M10.5 2.5 5 8l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
          </button>
          <div className="ts-adv__heading">
            <div className="t-eyebrow ts-on-dark-eyebrow">{scenario ? <>{scenario.eyebrow}{scenario.stage && <span className="ts-stage-name"> · {scenario.stage}</span>}</> : missionLine(fmt(tx(S.missionN), { n: String(adv.number).padStart(2, '0') }), tx(adv.meta))}</div>
            <h1 className="ts-adv__title">{tx(adv.title)}</h1>
          </div>
          {showClock && (
            <div className="t-hud-card t-hud-card--dark ts-adv__clock">
              <span className="t-num"><bdi>{fmt(tx(S.minutes), { t: Math.min(sim.t, adv.lessonMinutes), total: adv.lessonMinutes })}</bdi></span>
              <div className="t-meter t-meter--time"><i className="t-meter__fill" style={{ width: Math.min(100, (sim.t / adv.lessonMinutes) * 100) + '%' }} /></div>
            </div>
          )}
          {untimed && (phase === 'explore' || phase === 'result' || phase === 'puzzle') && (
            <div className="t-hud-card t-hud-card--dark ts-adv__clock ts-bell">
              <span className="ts-bell__label">{tx(scenario ? [S.beforeBell, S.midLesson, S.lessonEnd][scenario.phaseIndex] ?? S.beforeBell : S.beforeBell)}</span>
              <span className="t-meter t-meter--pips" role="img" aria-label={fmt(tx(S.studentsMet), { a: metCount, b: adv.students.length })}>
                {adv.students.map((st, i) => <i key={st.id} className={i < metCount ? 'on' : ''} />)}
              </span>
            </div>
          )}
        </div>
      </div>

      {scenario ? (() => {
        // the painted classroom: hub (58vh), focus push-in on a student (46vh), task settle (38vh)
        const P = plate();
        const actEv = phase === 'explore' && active ? findEvent(adv, active) : undefined;
        const it = actEv ? interactionOf(actEv) : undefined;
        const mode: 'hub' | 'focus' | 'task' = actEv ? (it && it !== 'investigate' && actEv.task ? 'task' : 'focus') : 'hub';
        const cam = mode === 'hub' ? undefined : cameraOn(P, actEv!.on, mode);
        const lookedAt = (id: string) => adv.events.some((e) => e.on === id && sim.done.includes(e.id));
        const unread = adv.students.filter((st) => pulsing.includes(st.id) && !lookedAt(st.id)).map((st) => st.id);
        const reactOn = phase === 'result' && last ? findEvent(adv, last.event)?.on : undefined;
        return (
          <div className={'ts-scene ps-scene is-' + mode + (dim ? ' is-dim' : '') + (phase === 'result' && reactOn ? ' has-bubble' : '')} data-mode={mode}>
            <PaintedScene camera={cam} breathe={mode === 'hub' && showPins ? unread : []} label={tx(adv.title)}>
              {(l) => {
                const clampX = (x: number) => Math.min(l.bw - 56, Math.max(56, x));
                // the HUD (rail, back, title) floats over the top of the art: tags never go under it
                const HUD_SAFE = 118;
                // name tags (R3-01, R4-02): a plate spot lists its placements in art space ("above", "side-l",
                // "side-r", "below"); the default is above, then the picture's left, then its right, then below
                // (the art is not mirrored, so the sides are the same in Arabic). A pill must stay in the scene,
                // clear the measured header and every other student's head (22 px circle). When nothing fits,
                // a dot on the head (44 px hit area; the name is in the row below the scene).
                type Place = 'above' | 'below' | 'side-l' | 'side-r' | 'dot';
                type Tag = { id: string; x: number; y: number; fx: number; hx: number; hy: number; place: Place; half: number };
                const rtl = lang === 'ar';
                const heads = adv.students.flatMap((st) => { const sp = P.spots[st.id]; return sp?.head && sp.figure ? [{ id: st.id, ...toPx(P, l, sp.head) }] : []; });
                const pillBox = (t: Pick<Tag, 'x' | 'y' | 'place' | 'half'>) =>
                  t.place === 'dot' ? { l: t.x - 8, r: t.x + 8, t: t.y - 8, b: t.y + 8 }
                  : t.place === 'above' ? { l: t.x - t.half, r: t.x + t.half, t: t.y - 38, b: t.y - 6 }
                    : t.place === 'below' ? { l: t.x - t.half, r: t.x + t.half, t: t.y + 12, b: t.y + 44 }
                      : t.place === 'side-l' ? { l: t.x - 10 - 2 * t.half, r: t.x - 10, t: t.y - 16, b: t.y + 16 }
                        : { l: t.x + 10, r: t.x + 10 + 2 * t.half, t: t.y - 16, b: t.y + 16 };
                const onHead = (id: string, b: { l: number; r: number; t: number; b: number }) => heads.some((h) => h.id !== id
                  && (Math.max(b.l, Math.min(h.x, b.r)) - h.x) ** 2 + (Math.max(b.t, Math.min(h.y, b.b)) - h.y) ** 2 < 22 * 22);
                const measured = hdr.length > 0;
                const inScene = (b: Box) => b.l >= 6 && b.r <= l.bw - 6 && b.t >= (measured ? 4 : HUD_SAFE - 24) && b.b <= l.bh - 40;
                const onHeader = (b: Box) => hdr.some((h) => b.l < h.r && h.l < b.r && b.t < h.b && h.t < b.b);
                const tags: Tag[] = mode === 'hub' && showPins ? adv.students.flatMap((st) => {
                  const sp = P.spots[st.id];
                  if (!sp?.head || !sp.figure) return [];
                  const head = toPx(P, l, sp.head);
                  const fx = toPx(P, l, sp.figure).x;
                  const half = (44 + 9 * tx(st.name).length) / 2; // pill width estimate (dot, padding, ~9 px a glyph)
                  const above: Tag = { id: st.id, x: clampX(fx), y: head.y - 0.045 * P.h * l.s, fx, hx: head.x, hy: head.y, place: 'above', half };
                  const below: Tag = { ...above, y: head.y + 0.05 * P.h * l.s, place: 'below' };
                  const side = (p: 'side-l' | 'side-r'): Tag => ({ ...above, x: head.x, y: head.y - 8, place: p });
                  const dot: Tag = { ...above, x: head.x, y: head.y, place: 'dot' };
                  // older plates may still say side-start / side-end (logical): map them to the art
                  const physical = (p: string): Place => (p === 'side-start' ? (rtl ? 'side-r' : 'side-l') : p === 'side-end' ? (rtl ? 'side-l' : 'side-r') : p as Place);
                  const prefs = (sp.tag === undefined ? ['above', 'side-l', 'side-r', 'below'] : Array.isArray(sp.tag) ? sp.tag : [sp.tag]).map(physical);
                  const cand = (p: Place): Tag => (p === 'above' ? above : p === 'below' ? below : p === 'dot' ? dot : side(p));
                  const ok = (t: Tag) => { const b = pillBox(t); return inScene(b) && !onHead(st.id, b) && !onHeader(b) && (measured || t.place !== 'above' || t.y - 44 >= HUD_SAFE); };
                  return [prefs.map(cand).find(ok) ?? dot];
                }) : [];
                const rows = tags.filter((t) => t.place === 'above' || t.place === 'below').sort((a, b) => a.x - b.x);
                for (let i = 1; i < rows.length; i++) {
                  const a = rows[i - 1], b = rows[i];
                  const gap = b.x - b.half - (a.x + a.half) - 6;
                  if (gap >= 0 || Math.abs(a.y - b.y) >= 46) continue;
                  const room = (t: Tag, dir: number) => Math.max(0, Math.min(t.half - 16 - dir * (t.x - t.fx), dir > 0 ? l.bw - 8 - t.half - t.x : t.x - t.half - 8));
                  const need = -gap;
                  const left = Math.min(need / 2 + Math.max(0, need / 2 - room(b, 1)), room(a, -1));
                  a.x -= left;
                  b.x += Math.min(need - left, room(b, 1));
                }
                const tagAt = Object.fromEntries(tags.map((t) => [t.id, t]));
                // the tags' boxes (pill ~50 px tall above, or below, the anchor): object rings step aside from them
                const tagBoxes = tags.map((t) => { const b = t.place === 'dot' ? { l: t.x - 22, r: t.x + 22, t: t.y - 22, b: t.y + 22 } : pillBox(t); return { l: b.l - 4, r: b.r + 4, t: b.t - 8, b: b.b + 8 }; });
                // each placed ring joins the boxes, so two rings never stack either
                const placeRing = (x0: number, y0: number) => {
                  const hit = (cx: number, cy: number) => tagBoxes.find((b) => cx + 24 > b.l && cx - 24 < b.r && cy + 24 > b.t && cy - 24 < b.b);
                  const fit = (cx: number) => Math.min(l.bw - 26, Math.max(26, cx));
                  let at = { x: x0, y: y0 };
                  for (let k = 0; k < 4; k++) {
                    const b = hit(at.x, at.y);
                    if (!b) break;
                    const side = at.x < (b.l + b.r) / 2 ? fit(b.l - 28) : fit(b.r + 28);
                    const other = at.x < (b.l + b.r) / 2 ? fit(b.r + 28) : fit(b.l - 28);
                    at = !hit(side, at.y) ? { x: side, y: at.y } : !hit(other, at.y) ? { x: other, y: at.y } : { x: at.x, y: b.b + 28 };
                  }
                  tagBoxes.push({ l: at.x - 26, r: at.x + 26, t: at.y - 26, b: at.y + 26 });
                  return at;
                };
                return (
                  <>
                    {mode === 'hub' && showPins && adv.students.map((st) => {
                      const t = tagAt[st.id];
                      if (!t) return null;
                      const needs = pulsing.includes(st.id);
                      const looked = lookedAt(st.id);
                      return (
                        <button key={st.id} type="button" className={'t-hot ps-tag' + (t.place === 'below' ? ' is-below' : t.place !== 'above' ? ' is-' + t.place : '') + (needs ? ' t-hot--needs' : '') + (looked ? ' is-looked' : '') + (reactOn === st.id ? ' is-react' : '')}
                          data-target={st.id} data-place={t.place} data-fx={Math.round(t.fx)} data-hx={Math.round(t.hx)} data-hy={Math.round(t.hy)}
                          style={{ left: t.x, top: t.y }} onClick={() => tapTarget(st.id)} aria-label={tx(st.name) + (needs ? ', ' + tx(S.lookCloser) : '')}>
                          <span className="ps-tag__pill glass"><b className="ps-tag__dot" aria-hidden="true" />{tx(st.name)}</span>
                          <i className="ps-tag__stem" aria-hidden="true" style={t.place === 'above' || t.place === 'below' ? { left: `calc(50% + ${Math.round(t.fx - t.x)}px)` } : undefined} />
                        </button>
                      );
                    })}
                    {mode === 'hub' && showPins && adv.objects.map((o) => {
                      const sp = P.spots[o.id];
                      if (!sp?.at) return null;
                      const at0 = toPx(P, l, sp.at);
                      const at = placeRing(Math.min(l.bw - 26, Math.max(26, at0.x)), Math.max(HUD_SAFE + 24, Math.min(l.bh - 167, at0.y))); // R2-m3: above the handoff
                      const needs = pulsing.includes(o.id);
                      return (
                        <button key={o.id} type="button" className={'t-hot t-hot--object ps-ring' + (needs ? ' t-hot--needs' : '')} data-target={o.id}
                          style={{ left: at.x, top: at.y }} onClick={() => tapTarget(o.id)} aria-label={tx(o.label) + (needs ? ', ' + tx(S.lookCloser) : '')}>
                          <span className="ps-ring__in glass"><Icon name={OBJ_ICON[o.id] ?? 'look'} size={18} /></span>
                          {needs && <i className="ps-dot" aria-hidden="true" />}
                        </button>
                      );
                    })}
                    {/* the open event's line: a glass caption low on the art (mock 04), clear of the title HUD and the faces */}
                    {actEv && (() => {
                      // m-B2: the bubble sits low on the art; it may grow up only to the measured header
                      // (+6 px). Too little room (short task scenes): no bubble, the line heads the panel.
                      // m-1 (rc4): whole lines only: the bubble shows when at least 2 full lines fit, else it is dropped
                      const top = Math.max(0, ...hdr.map((h) => h.b)) + 6;
                      const LINE = 23, PAD = 20; // 17 px serif at 1.35, 10 px padding top and bottom
                      const lines = Math.floor((l.bh - 74 - top - PAD) / LINE);
                      if (lines < 2) return null;
                      return <div className="ps-say glass" data-lines={lines} style={{ maxHeight: lines * LINE + PAD, WebkitLineClamp: lines }}>{tx(actEv.line)}</div>;
                    })()}
                    {phase === 'result' && last && reactOn && (() => {
                      const sp = P.spots[reactOn];
                      const pt = sp?.head ?? sp?.at;
                      if (!pt) return null;
                      const h = toPx(P, l, pt);
                      const body = tx(last.outcome.body);
                      const m = body.search(/[.!?؟…](\s|$)/);
                      const line = m > 0 && m < body.length - 1 ? body.slice(0, m + 1) : body;
                      return <div className={'ts-moment ps-moment ts-moment--' + last.outcome.tone} data-moment={reactOn} key={last.at}
                        style={{ left: clampX(h.x), top: Math.max(HUD_SAFE + 64, h.y - 12) }}>{line}</div>;
                    })()}
                  </>
                );
              }}
            </PaintedScene>
            <span className="ps-scene__sr" aria-live="polite">{reactOn ? tx(adv.title) : ''}</span>
          </div>
        );
      })() : (
      <div className={'ts-scene' + (dim ? ' is-dim' : '')}>
        <ClassScene label={tx(adv.title)} lit={activeOn ? [activeOn] : []}
          moods={Object.fromEntries(adv.students.map((st) => [st.id, band(sim.students[st.id]) as Mood]))}
          react={phase === 'result' && last ? findEvent(adv, last.event)?.on ?? null : null} />
        {phase === 'result' && last && scenario && (() => {
          // the class reacts first: the outcome's first line over the student (or object) it happened to
          const on = findEvent(adv, last.event)?.on;
          const spot = adv.students.find((st) => st.id === on) ?? adv.objects.find((o) => o.id === on);
          if (!spot) return null;
          const body = tx(last.outcome.body);
          const m = body.search(/[.!?؟…](\s|$)/);
          const line = m > 0 && m < body.length - 1 ? body.slice(0, m + 1) : body;
          return <div className={'ts-moment ts-moment--' + last.outcome.tone} data-moment={on} key={last.at}
            style={{ left: Math.min(80, Math.max(20, spot.x)) + '%', top: Math.max(14, spot.y - 6) + '%' }}>{line}</div>;
        })()}
        {decor.map(({ slot, item, pos }) => (
          <span key={slot} className="ts-decor" style={{ left: pos!.x + '%', top: pos!.y + '%' }} title={tx(item!.name)} aria-hidden="true">{item!.icon}</span>
        ))}
        {phase === 'mission' && !scenario && (
          <div className="t-mission ts-mission">
            <span className="t-mission__tag">{fmt(tx(S.missionN), { n: String(adv.number).padStart(2, "0") })}</span>
            <h2 className="t-mission__title">{tx(adv.title)}</h2>
            <ul className="t-mission__lines">{S.missionLines.map((l, i) => <li key={i}>{tx(l)}</li>)}</ul>
            <p className="t-mission__meta">{`${gradeOf(tx(adv.meta))} · ${tx(S.missionMeta)}`}</p>
          </div>
        )}
        {phase === 'closing' && done?.ending && (
          <div className="ts-caption ts-closing-cap">
            <span className="t-eyebrow ts-on-dark-eyebrow">{tx(S.ending)} · {tx(done.ending.title)}</span>
            <p className="t-narration">{tx(done.ending.narration)}</p>
          </div>
        )}
        {phase === 'film' && film[shot] && (() => {
          const sh = film[shot];
          const s = sh.who ? findStudent(adv, sh.who) : undefined;
          return (
            <>
              {s && sh.line && (
                <div className="ts-bubble" key={shot} style={{ left: Math.min(Math.max(s.x - 20, 2), 52) + '%', top: Math.max(4, s.y - 26) + '%' }}>
                  <b>{tx(s.name)}</b>{tx(sh.line)}
                </div>
              )}
              {sh.narration && <div className="ts-caption" key={'c' + shot}>{tx(sh.narration)}</div>}
            </>
          );
        })()}
        {showPins && adv.students.map((s) => {
          const needs = pulsing.includes(s.id);
          const met = untimed ? adv.events.some((e) => e.on === s.id && (sim.done.includes(e.id) || !!sim.profiles?.[e.id])) : true;
          const b = band(sim.students[s.id]);
          const cls = 't-hot' + (met ? ` t-hot--${b}` : '') + (needs ? ' t-hot--needs' : '') + (activeOn === s.id ? ' t-hot--active' : activeOn ? ' t-hot--quiet' : '');
          return (
            <button key={s.id} type="button" className={cls} data-target={s.id} style={{ left: s.x + '%', top: s.y + '%' }}
              onClick={() => tapTarget(s.id)} aria-label={tx(s.name) + (needs ? ', ' + tx(S.lookCloser) : '')}>
              <span className="t-hot__ring">{tx(s.name).charAt(0)}</span>
              {needs && <span className="t-hot__flag" aria-hidden="true">?</span>}
              <span className="t-hot__name">{tx(s.name)}</span>
            </button>
          );
        })}
        {showPins && scenario && adv.students.map((s) => SCENE_LABELS[s.id] && (
          <span key={'l' + s.id} className="ts-kid-label" data-label={s.id} aria-hidden="true"
            style={{ left: SCENE_LABELS[s.id].x + '%', top: SCENE_LABELS[s.id].y + '%' }}>{tx(s.name)}</span>
        ))}
        {showPins && adv.objects.map((o) => {
          const needs = pulsing.includes(o.id);
          const cls = 't-hot t-hot--object' + (needs ? ' t-hot--needs' : '') + (activeOn === o.id ? ' t-hot--active' : activeOn ? ' t-hot--quiet' : '');
          return (
            <button key={o.id} type="button" className={cls} data-target={o.id} style={{ left: o.x + '%', top: o.y + '%' }}
              onClick={() => tapTarget(o.id)} aria-label={tx(o.label) + (needs ? ', ' + tx(S.lookCloser) : '')}>
              <span className="t-hot__ring">{o.icon}</span>
              {needs && <span className="t-hot__flag" aria-hidden="true">?</span>}
              <span className="t-hot__name">{scenario && S.shortLabel[o.id] ? tx(S.shortLabel[o.id]) : tx(o.label)}</span>
            </button>
          );
        })}
        {!scenario && tray}
      </div>
      )}

      <div className="ts-dock" ref={panel}>{scenario && tray && <div className="ts-uni-tray">{tray}</div>}{panelBody}</div>
      {replaying && phase === 'mission' && <p className="ts-note">{tx(S.replayNote)}</p>}
    </main>
  );
}
