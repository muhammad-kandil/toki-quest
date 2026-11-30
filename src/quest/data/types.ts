/**
 * Alef Classroom Quest — content data contract.
 *
 * Source of truth: docs/quest/DIRECTION.md ("Content data contract").
 * Everything in the contract is reproduced here unchanged. A few OPTIONAL
 * fields are added (marked "ext") so that team-written material can be flagged
 * and the storyboard's recovery spec (playable recovery decisions, C3
 * variants A/B) can be expressed. An object that ignores the ext fields is
 * still a valid contract object. See docs/quest/CONTENT_NOTES.md.
 */

export type MissionId = 'science' | 'english' | 'math' | 'arabic' | 'social' | 'islamic';
export type Slot = '0-2' | '2-5' | '5-7' | '7-10';

/** Bilingual string. */
export type L = {
  en: string;
  ar: string;
  /** One side is a team translation; a native speaker must review it. */
  needsNativeReview?: boolean;
  /** ext: written by the team (not in the Alef docs); Alef must verify. */
  draft?: boolean;
};

export interface Option {
  id: string;
  text: L;
}

/** ext: a short playable decision (same shape as BranchEvent.choice). */
export interface Choice {
  prompt: L;
  options: { id: string; text: L; effective: boolean; feedback: L }[];
}

export interface Recovery {
  scene: L[];
  task: 'reattempt' | 'choose';
  hint?: L;
  /** ext: required when task === 'choose' — the recovery decision itself. */
  choice?: Choice;
  /**
   * ext: storyboard "Challenge 3 variant A/B". The engine picks one variant
   * by classroom evidence (A = an operation/content misconception surfaced,
   * B = a correct answer that cannot be justified) and plays its scene and
   * choice instead of the base ones. Never adds XP.
   */
  variants?: RecoveryVariant[];
}

export interface RecoveryVariant {
  id: 'A' | 'B';
  /** Designer-facing description of when the variant plays (not shown). */
  when: string;
  scene: L[];
  choice: Choice;
}

export interface Base {
  id: string;
  slot: Slot;
  title: L;
  prompt: L;
  /** ext: classroom evidence shown before the prompt (doc-verbatim only). */
  evidence?: L;
  effective: L;
  lessEffective: L;
  recovery: Recovery;
}

export interface MCQ extends Base {
  kind: 'mcq';
  options: Option[];
  correct: string;
}

export interface Order extends Base {
  kind: 'order';
  cards: Option[];
  correctOrder: string[];
}

export interface DropdownSlot {
  options: Option[];
  correct: string;
}

export interface Dropdown extends Base {
  kind: 'dropdown';
  /** Sentence with {1} and {2} placeholders. */
  template: L;
  slots: [DropdownSlot, DropdownSlot];
}

export interface Match extends Base {
  kind: 'match';
  groups: Option[];
  responses: Option[];
  /** group id -> response id */
  pairs: Record<string, string>;
}

export type Challenge = MCQ | Order | Dropdown | Match;

export interface BranchEvent {
  id: string;
  /** The doc's branching-event line (verbatim on the authoring side). */
  text: L;
  scene: L[];
  choice?: Choice;
  draft: true;
}

export interface Mission {
  id: MissionId;
  grade: number;
  topic: L;
  title: L;
  teacher: { id: string; name: L; gender: 'f' | 'm' };
  /** Scene-setting beats (team-written from the doc's scene description). */
  intro: L[];
  /** Passage / situation shown (verbatim). */
  stimulus?: L;
  pathways: boolean;
  challenges: [MCQ, Order, Dropdown, Match];
  branches: BranchEvent[];
  achievement: L;
}
