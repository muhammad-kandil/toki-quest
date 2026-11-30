/**
 * Mission run engine (pure, no React): flow, grading, scoring, seeded views.
 *
 * Scoring (DIRECTION.md, verbatim rules):
 *  - 25 XP per core challenge, FIRST submission only, capped at 100. Recovery adds no XP.
 *  - Simulated readiness starts at 40; +15 for an effective decision, +3 for a less effective one.
 *  - Results: ≥ 75 XP → Purposeful Launch, else Developing Practice; plus the subject achievement.
 * Every list the player sees is shuffled with a key on the run seed; answer keys stay here
 * (the UI gets display items and sends back ids).
 */
import type { BranchEvent, Challenge, Choice, L, Option, Mission, MissionId } from '../data/types';
import { hash32, mulberry32, shuffleKeyed } from './rng';

export const XP_PER_CHALLENGE = 25;
export const XP_CAP = 100;
export const READINESS_START = 40;
export const READINESS_EFFECTIVE = 15;
export const READINESS_LESS = 3;
export const PURPOSEFUL_AT = 75;

export type Answer =
  | { kind: 'mcq'; choice: string }
  | { kind: 'order'; order: string[] }
  | { kind: 'dropdown'; picks: [string, string] }
  | { kind: 'match'; pairs: Record<string, string> };

export type Step =
  | { t: 'intro' }
  | { t: 'challenge'; i: number }
  | { t: 'recovery'; i: number }
  | { t: 'branch' }
  | { t: 'results' };

export interface ChallengeResult {
  id: string;
  /** Graded on the first submission only. */
  correct: boolean;
  first: Answer;
  /** Recovery attempts made, and whether one succeeded. */
  attempts: number;
  recovered: boolean;
  /** The last recovery reattempt, so a reload (or the next try) shows the player's own arrangement and its flags. */
  last?: Answer;
}

export interface BranchState {
  id: string;
  /** Plays after challenge index 1 (C2) or 2 (C3): always between C2 and C4. */
  after: 1 | 2;
  choice?: string;
  effective?: boolean;
  done: boolean;
}

export interface RunState {
  v: 1;
  mission: MissionId;
  seed: number;
  startedAt: number;
  xp: number;
  readiness: number;
  results: (ChallengeResult | null)[];
  branch: BranchState | null;
  /** C3 recovery variant for this run (seeded): A = a content misconception, B = right but unexplained. */
  variant: 'A' | 'B' | null;
  step: Step;
}

/* ---------------- branch draw ---------------- */

/** At most one branch event per run, seeded: about 4 runs in 5 have one, between C2 and C4. */
export function drawBranch(m: Mission, seed: number, force?: { id?: string | 'none'; after?: 1 | 2 }): BranchState | null {
  if (force?.id === 'none' || !m.branches.length) return null;
  const r = mulberry32(hash32(`${seed >>> 0}:${m.id}:branch`));
  const roll = r(), pick = r(), where = r();
  const forced = force?.id ? m.branches.find((b) => b.id === force.id) : undefined;
  if (!forced && roll >= 0.8) return null;
  const b = forced ?? m.branches[Math.floor(pick * m.branches.length)];
  return { id: b.id, after: force?.after ?? (where < 0.5 ? 1 : 2), done: false };
}

export function startRun(m: Mission, seed: number, now = 0, force?: { id?: string | 'none'; after?: 1 | 2; variant?: 'A' | 'B' }): RunState {
  return {
    v: 1, mission: m.id, seed: seed >>> 0, startedAt: now,
    xp: 0, readiness: READINESS_START,
    results: m.challenges.map(() => null),
    branch: drawBranch(m, seed, force),
    variant: drawVariant(m, seed, force?.variant),
    step: { t: 'intro' },
  };
}

/** Which C3 variant this run's classroom shows (seeded, or forced for QA). */
export function drawVariant(m: Mission, seed: number, force?: 'A' | 'B'): 'A' | 'B' | null {
  const vs = m.challenges[2].recovery.variants;
  if (!vs?.length) return null;
  if (force && vs.some((v) => v.id === force)) return force;
  return mulberry32(hash32(`${seed >>> 0}:${m.id}:variant`))() < 0.5 ? vs[0].id : vs[vs.length - 1].id;
}

/** The recovery as played this run: a C3 variant replaces the base scene and decision. */
export interface PlayedRecovery { task: 'reattempt' | 'choose'; scene: L[]; hint?: L; choice?: Choice }
export function recoveryOf(r: RunState, c: Challenge): PlayedRecovery {
  const rec = c.recovery;
  const v = r.variant && rec.variants?.find((x) => x.id === r.variant);
  if (v) return { task: 'choose', scene: v.scene, hint: rec.hint, choice: v.choice };
  return { task: rec.task, scene: rec.scene, hint: rec.hint, choice: rec.choice };
}

/** A recovery decision ('choose'): effective ends the recovery; never XP. */
export function chooseRecovery(r: RunState, m: Mission, optionId: string): { run: RunState; effective: boolean; feedback?: L } {
  const s = r.step;
  if (s.t !== 'recovery') throw new Error('recovery outside a recovery step');
  const rec = recoveryOf(r, m.challenges[s.i]);
  const o = rec.choice?.options.find((x) => x.id === optionId);
  const effective = !!o?.effective;
  const results = r.results.slice();
  const prev = results[s.i]!;
  results[s.i] = { ...prev, attempts: prev.attempts + 1, recovered: prev.recovered || effective };
  return { run: { ...r, results }, effective, feedback: o?.feedback };
}

/**
 * Progressive hints (team decision): the first miss gets a nudge, the spelled-out
 * hint shows only after a second miss.
 */
export const hintLevel = (attempts: number): 'none' | 'nudge' | 'full' => (attempts >= 2 ? 'full' : attempts === 1 ? 'nudge' : 'none');

/* ---------------- grading (answer keys never leave the engine) ---------------- */

export function grade(c: Challenge, a: Answer): boolean {
  switch (c.kind) {
    case 'mcq': return a.kind === 'mcq' && a.choice === c.correct;
    case 'order': return a.kind === 'order' && a.order.length === c.correctOrder.length && a.order.every((id, i) => id === c.correctOrder[i]);
    case 'dropdown': return a.kind === 'dropdown' && a.picks[0] === c.slots[0].correct && a.picks[1] === c.slots[1].correct;
    case 'match': return a.kind === 'match' && Object.keys(c.pairs).length === Object.keys(a.pairs).length && Object.entries(c.pairs).every(([g, r]) => a.pairs[g] === r);
  }
}

/**
 * For recovery feedback without revealing the key: which parts are not yet right
 * (order positions, dropdown slots, match groups). Never says what the right one is.
 */
export function mismatches(c: Challenge, a: Answer): string[] {
  switch (c.kind) {
    case 'mcq': return a.kind === 'mcq' && a.choice !== c.correct ? [a.choice] : [];
    case 'order': return a.kind === 'order' ? a.order.filter((id, i) => id !== c.correctOrder[i]) : [];
    case 'dropdown': return a.kind === 'dropdown' ? (['1', '2'] as const).filter((_, i) => a.picks[i] !== c.slots[i].correct) : [];
    case 'match': return a.kind === 'match' ? Object.keys(c.pairs).filter((g) => a.pairs[g] !== c.pairs[g]) : [];
  }
}

/* ---------------- flow ---------------- */

const cur = (r: RunState) => r.step;

/** Submit a challenge's FIRST answer: scores it (once), moves readiness. */
export function submit(r: RunState, m: Mission, a: Answer): { run: RunState; correct: boolean } {
  const s = cur(r);
  if (s.t !== 'challenge') throw new Error('submit outside a challenge');
  const c = m.challenges[s.i];
  if (r.results[s.i]) return { run: r, correct: r.results[s.i]!.correct }; // first submission only
  const correct = grade(c, a);
  const results = r.results.slice();
  results[s.i] = { id: c.id, correct, first: a, attempts: 0, recovered: false };
  return {
    run: {
      ...r, results,
      xp: Math.min(XP_CAP, r.xp + (correct ? XP_PER_CHALLENGE : 0)),
      readiness: Math.min(100, r.readiness + (correct ? READINESS_EFFECTIVE : READINESS_LESS)),
    },
    correct,
  };
}

/** A recovery attempt: never XP, never readiness. */
export function submitRecovery(r: RunState, m: Mission, a: Answer): { run: RunState; correct: boolean; wrong: string[] } {
  const s = cur(r);
  if (s.t !== 'recovery') throw new Error('recovery outside a recovery step');
  const c = m.challenges[s.i];
  const correct = grade(c, a);
  const results = r.results.slice();
  const prev = results[s.i]!;
  results[s.i] = { ...prev, attempts: prev.attempts + 1, recovered: prev.recovered || correct, last: a };
  return { run: { ...r, results }, correct, wrong: correct ? [] : mismatches(c, a) };
}

export function chooseBranch(r: RunState, m: Mission, optionId: string | null): RunState {
  if (!r.branch) return r;
  const b = m.branches.find((x) => x.id === r.branch!.id);
  const o = b?.choice?.options.find((x) => x.id === optionId);
  return { ...r, branch: { ...r.branch, choice: o?.id, effective: o?.effective, done: true } };
}

/** The step after the current one is finished. */
export function nextStep(r: RunState, m: Mission): Step {
  const s = cur(r);
  const after = (i: number): Step => {
    if (r.branch && !r.branch.done && r.branch.after === i) return { t: 'branch' };
    return i + 1 < m.challenges.length ? { t: 'challenge', i: i + 1 } : { t: 'results' };
  };
  switch (s.t) {
    case 'intro': return { t: 'challenge', i: 0 };
    case 'challenge': {
      const res = r.results[s.i];
      if (!res) return s;
      return res.correct ? after(s.i) : { t: 'recovery', i: s.i };
    }
    case 'recovery': return after(s.i);
    case 'branch': return r.branch ? (r.branch.after + 1 < m.challenges.length ? { t: 'challenge', i: r.branch.after + 1 } : { t: 'results' }) : s;
    case 'results': return s;
  }
}

export const advance = (r: RunState, m: Mission): RunState => {
  const step = nextStep(r, m);
  // leaving a branch marks it done (skipped choices count as seen)
  const branch = r.step.t === 'branch' && r.branch && !r.branch.done ? { ...r.branch, done: true } : r.branch;
  return { ...r, branch, step };
};

/* ---------------- results ---------------- */

export type ResultTitle = 'purposeful' | 'developing';
export const titleOf = (xp: number): ResultTitle => (xp >= PURPOSEFUL_AT ? 'purposeful' : 'developing');
/** The subject achievement is earned with a Purposeful Launch. */
export const achievementEarned = (xp: number) => xp >= PURPOSEFUL_AT;

/* ---------------- seeded views (display order only) ---------------- */

/** A decision's options in this run's seeded order. */
export function choiceOptions(r: RunState, c: Choice, k: string): Choice['options'] { return shuffleKeyed(c.options, key(r, k, 'options')); }

const key = (r: RunState, ...parts: string[]) => [r.seed >>> 0, r.mission, ...parts].join(':');

export interface View {
  mcq?: Option[];
  /** The order task's starting arrangement (never already solved). */
  order?: Option[];
  dropdown?: [Option[], Option[]];
  match?: { groups: Option[]; responses: Option[] };
}

export function viewOf(r: RunState, c: Challenge): View {
  switch (c.kind) {
    case 'mcq': return { mcq: shuffleKeyed(c.options, key(r, c.id, 'options')) };
    case 'order': {
      let cards = shuffleKeyed(c.cards, key(r, c.id, 'cards'));
      if (cards.every((x, i) => x.id === c.correctOrder[i]) && cards.length > 1) cards = [...cards.slice(1), cards[0]];
      return { order: cards };
    }
    case 'dropdown': return { dropdown: [shuffleKeyed(c.slots[0].options, key(r, c.id, 's1')), shuffleKeyed(c.slots[1].options, key(r, c.id, 's2'))] };
    case 'match': return { match: { groups: shuffleKeyed(c.groups, key(r, c.id, 'groups')), responses: shuffleKeyed(c.responses, key(r, c.id, 'responses')) } };
  }
}

export function branchOptions(r: RunState, b: BranchEvent): Choice['options'] {
  return b.choice ? shuffleKeyed(b.choice.options, key(r, b.id, 'options')) : [];
}

/** Story clock: minutes into the ten-minute Launch at the start of a slot. */
export const slotStart = (slot: string) => Number(slot.split('-')[0]);
export const slotEnd = (slot: string) => Number(slot.split('-')[1]);
