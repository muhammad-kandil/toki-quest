/**
 * Power-ups (pure). Consumables bought in the shop, used inside an
 * adventure, at most once each per adventure. None reveals the "best"
 * answer or skips a decision the teacher would otherwise make about a
 * student's learning.
 */
import type { PowerupId } from '../dev/shopFixture';
import type { Text } from '../../i18n/types';
import type { Adventure, Student } from '../types';
import type { SimState } from './sim';
import type { GameSave } from './save';

export const POWERUPS: PowerupId[] = ['parent-call', 'second-look', 'rewind'];
/** Synthetic outcome id the (removed) Teaching assistant wrote to the path; older saves may still contain it. */
export const ASSIST_OUTCOME = '__assist';

export const owned = (s: GameSave, id: PowerupId) => Math.max(0, s.powerups[id] ?? 0);
export const canUse = (s: GameSave, used: PowerupId[], id: PowerupId) => owned(s, id) > 0 && !used.includes(id);
export function consume(s: GameSave, id: PowerupId): GameSave {
  return { ...s, powerups: { ...s.powerups, [id]: Math.max(0, owned(s, id) - 1) } };
}


/**
 * Rewind: go back to the state before the last choice. `history` holds the
 * state before each choice. The undone outcome is kept in `rewound` so the
 * notebook records both branches.
 */
export function rewind(history: SimState[], current: SimState): { sim: SimState; history: SimState[]; undone: string } | null {
  if (!history.length || !current.path.length) return null;
  const prev = history[history.length - 1];
  const undone = current.path[current.path.length - 1].outcome;
  const kept = [...(current.rewound ?? [])];
  if (!undone.startsWith('__') && !kept.includes(undone)) kept.push(undone);
  return { sim: { ...prev, rewound: kept }, history: history.slice(0, -1), undone };
}

/** Second look: the first student whose peek is not yet seen — sets the flag and returns the text. */
export function secondLook(sim: SimState, adv: Adventure): { sim: SimState; student: Student; text: Text } | null {
  const s = adv.students.find((x) => x.peek && !sim.flags[x.peek.setFlag]);
  if (!s || !s.peek) return null;
  return { sim: { ...sim, flags: { ...sim.flags, [s.peek.setFlag]: true } }, student: s, text: s.peek.text };
}

/** Parent call: students with a home-context line (content adds Student.homeNote; hidden until then). */
export const parentCallTargets = (adv: Adventure): Student[] => adv.students.filter((s) => !!s.homeNote);

/** Rewind waits this long on the outcome card, so the teacher reads what happened before taking it back. */
export const REWIND_DWELL_MS = 1500;

export type PowerupPhase = 'watch' | 'sim' | 'result' | 'other';

/** Whether a power-up applies right now (independent of owning it). */
export function applicable(id: PowerupId, ctx: { phase: PowerupPhase; sim: SimState; adv: Adventure; history: SimState[]; activeEvent: string | null; resultShownMs?: number }): boolean {
  switch (id) {
    case 'parent-call': return ctx.phase === 'watch' && parentCallTargets(ctx.adv).length > 0;
    case 'second-look': return ctx.phase === 'sim' && !ctx.activeEvent && ctx.adv.students.some((s) => s.peek && !ctx.sim.flags[s.peek.setFlag]);
    case 'rewind': return ctx.phase === 'result' && ctx.history.length > 0 && (ctx.resultShownMs ?? 0) >= REWIND_DWELL_MS;
  }
}
