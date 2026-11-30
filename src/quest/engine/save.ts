/**
 * Quest meta (DIRECTION.md §7): campus progress per subject, a free Term Pass that
 * advances on firsts, Thank-you notes earned in play and spent in the shop
 * (outfits, decor, information power-ups), a notebook of runs, and the active
 * run for save/resume. No streaks, no energy, no pay.
 */
import type { MissionId } from '../data/types';
import { achievementEarned, titleOf, type ResultTitle, type RunState } from './run';

/** Campus order follows SIX_SUBJECTS.md (as in data/missions MISSIONS). */
export const SUBJECTS: MissionId[] = ['science', 'english', 'math', 'arabic', 'social', 'islamic'];
export const PASS_STAGES = 12;
export const NOTEBOOK_MAX = 60;

export interface MissionProgress { runs: number; best: number; bestReadiness: number; title?: ResultTitle; achievement: boolean }
export interface RunRecord {
  mission: MissionId; seed: number; at: number; xp: number; readiness: number; title: ResultTitle;
  results: { id: string; correct: boolean; recovered: boolean }[];
  branch?: { id: string; effective?: boolean };
}
export interface QuestSave {
  v: 1;
  lang?: 'en' | 'ar';
  /** Mixed into run seeds so two players don't share a sequence. */
  seedBase: number;
  runsStarted: number;
  missions: Partial<Record<MissionId, MissionProgress>>;
  notebook: RunRecord[];
  pass: { stage: number; firsts: string[]; claimed: number[] };
  notes: number;
  owned: string[];
  equipped: { outfit?: string; decor?: string };
  powerups: Record<string, number>;
  active?: RunState;
  settings: { reducedMotion?: boolean; sound?: boolean; captions?: boolean };
}

export const newSave = (seedBase: number): QuestSave => ({
  v: 1, seedBase: seedBase >>> 0, runsStarted: 0, missions: {}, notebook: [],
  pass: { stage: 0, firsts: [], claimed: [] }, notes: 0, owned: [], equipped: {}, powerups: {}, settings: {},
});

const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const arr = <T,>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
const num = (x: unknown, d = 0) => (typeof x === 'number' && isFinite(x) ? x : d);

/** Tolerant load: anything malformed becomes a fresh field, never a crash. */
export function normalizeSave(raw: unknown, seedBase: number): QuestSave {
  const r = obj(raw);
  if (r.v !== 1) return newSave(seedBase);
  const p = obj(r.pass);
  const active = obj(r.active);
  return {
    v: 1,
    lang: r.lang === 'ar' || r.lang === 'en' ? r.lang : undefined,
    seedBase: num(r.seedBase, seedBase) >>> 0,
    runsStarted: num(r.runsStarted),
    missions: obj(r.missions) as QuestSave['missions'],
    notebook: arr<RunRecord>(r.notebook).slice(0, NOTEBOOK_MAX),
    pass: { stage: Math.min(PASS_STAGES, num(p.stage)), firsts: arr<string>(p.firsts), claimed: arr<number>(p.claimed) },
    notes: Math.max(0, num(r.notes)),
    owned: arr<string>(r.owned),
    equipped: obj(r.equipped) as QuestSave['equipped'],
    powerups: obj(r.powerups) as Record<string, number>,
    active: active.v === 1 && typeof active.mission === 'string' && active.step ? (active as unknown as RunState) : undefined,
    settings: obj(r.settings) as QuestSave['settings'],
  };
}

/** A run's seed: the player's base mixed with a run counter (or a QA seed). */
export const runSeed = (s: QuestSave, qa?: number) => (qa !== undefined ? qa >>> 0 : (Math.imul(s.seedBase ^ 0x9e3779b9, s.runsStarted + 1) >>> 0));

/* ---------------- Term Pass ---------------- */

/** Firsts that move the pass (one stage each): a subject completed, a Purposeful Launch, an achievement, a recovery played through, a branch event met. */
export type FirstKind = 'complete' | 'purposeful' | 'recovered' | 'branch';
export function passFirst(s: QuestSave, kind: FirstKind, id: string): { save: QuestSave; moved: boolean } {
  const k = `${kind}:${id}`;
  if (s.pass.firsts.includes(k) || s.pass.stage >= PASS_STAGES) return { save: s, moved: false };
  return { save: { ...s, pass: { ...s.pass, firsts: [...s.pass.firsts, k], stage: s.pass.stage + 1 } }, moved: true };
}

/** Pass rewards: notes, an outfit or a decor item at some stages. */
export interface PassReward { stage: number; notes?: number; item?: string }
export const PASS_REWARDS: PassReward[] = Array.from({ length: PASS_STAGES }, (_, i) => {
  const stage = i + 1;
  if (stage === 3) return { stage, item: 'outfit-teal' };
  if (stage === 6) return { stage, item: 'decor-plant' };
  if (stage === 9) return { stage, item: 'outfit-lilac' };
  if (stage === 12) return { stage, item: 'decor-library' };
  return { stage, notes: stage % 2 ? 2 : 3 };
});

export function claimPass(s: QuestSave, stage: number): QuestSave {
  if (stage > s.pass.stage || s.pass.claimed.includes(stage)) return s;
  const rw = PASS_REWARDS.find((r) => r.stage === stage);
  if (!rw) return s;
  return {
    ...s,
    notes: s.notes + (rw.notes ?? 0),
    owned: rw.item && !s.owned.includes(rw.item) ? [...s.owned, rw.item] : s.owned,
    pass: { ...s.pass, claimed: [...s.pass.claimed, stage] },
  };
}

/* ---------------- shop ---------------- */

export type ShopKind = 'outfit' | 'decor' | 'powerup';
export interface ShopItem { id: string; kind: ShopKind; price: number; colour?: string }
export const SHOP: ShopItem[] = [
  { id: 'outfit-classic', kind: 'outfit', price: 0, colour: '#4b2e83' },
  { id: 'outfit-teal', kind: 'outfit', price: 4, colour: '#008c8a' },
  { id: 'outfit-lilac', kind: 'outfit', price: 4, colour: '#8b6cc4' },
  { id: 'outfit-sand', kind: 'outfit', price: 5, colour: '#b08a5a' },
  { id: 'decor-plant', kind: 'decor', price: 3 },
  { id: 'decor-library', kind: 'decor', price: 5 },
  { id: 'decor-poster', kind: 'decor', price: 3 },
  // information power-ups only: they show evidence again, never an answer
  { id: 'pu-replay', kind: 'powerup', price: 2 },
  { id: 'pu-evidence', kind: 'powerup', price: 2 },
];

export function buy(s: QuestSave, id: string): QuestSave {
  const it = SHOP.find((x) => x.id === id);
  if (!it || s.notes < it.price) return s;
  if (it.kind === 'powerup') return { ...s, notes: s.notes - it.price, powerups: { ...s.powerups, [id]: (s.powerups[id] ?? 0) + 1 } };
  if (s.owned.includes(id)) return s;
  return { ...s, notes: s.notes - it.price, owned: [...s.owned, id] };
}
export function equip(s: QuestSave, id: string): QuestSave {
  const it = SHOP.find((x) => x.id === id);
  if (!it || it.kind === 'powerup' || (it.price > 0 && !s.owned.includes(id))) return s;
  return { ...s, equipped: { ...s.equipped, [it.kind]: id } };
}
export function usePowerup(s: QuestSave, id: string): { save: QuestSave; ok: boolean } {
  if ((s.powerups[id] ?? 0) < 1) return { save: s, ok: false };
  return { save: { ...s, powerups: { ...s.powerups, [id]: s.powerups[id] - 1 } }, ok: true };
}

/* ---------------- finishing a run ---------------- */

export interface RunGains { notes: number; passSteps: number; firsts: string[]; achievementNew: boolean }

/** Record a finished run: notebook, progress, firsts (pass), notes (first completion +2, first Purposeful +3). */
export function finishRun(s0: QuestSave, run: RunState): { save: QuestSave; gains: RunGains } {
  let s = s0;
  const id = run.mission;
  const prev = s.missions[id];
  const title = titleOf(run.xp);
  const ach = achievementEarned(run.xp);
  const firsts: string[] = [];
  let notes = 0;
  let steps = 0;
  const first = (kind: FirstKind) => { const r = passFirst(s, kind, id); s = r.save; if (r.moved) { steps++; firsts.push(`${kind}:${id}`); } };
  if (!prev?.runs) { notes += 2; }
  if (ach && !prev?.achievement) notes += 3;
  first('complete');
  if (title === 'purposeful') first('purposeful');
  if (run.results.some((x) => x?.recovered)) first('recovered');
  if (run.branch?.done) first('branch');
  const record: RunRecord = {
    mission: id, seed: run.seed, at: run.startedAt, xp: run.xp, readiness: run.readiness, title,
    results: run.results.map((x) => ({ id: x?.id ?? '', correct: !!x?.correct, recovered: !!x?.recovered })),
    branch: run.branch ? { id: run.branch.id, effective: run.branch.effective } : undefined,
  };
  s = {
    ...s,
    notes: s.notes + notes,
    notebook: [record, ...s.notebook].slice(0, NOTEBOOK_MAX),
    missions: {
      ...s.missions,
      [id]: {
        runs: (prev?.runs ?? 0) + 1,
        best: Math.max(prev?.best ?? 0, run.xp),
        bestReadiness: Math.max(prev?.bestReadiness ?? 0, run.readiness),
        title: (prev?.best ?? -1) >= run.xp ? prev?.title : title,
        achievement: !!prev?.achievement || ach,
      },
    },
    active: undefined,
  };
  return { save: s, gains: { notes, passSteps: steps, firsts, achievementNew: ach && !prev?.achievement } };
}
