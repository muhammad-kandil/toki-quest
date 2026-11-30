/**
 * Alef Classroom Quest — content data contract (docs/quest/DIRECTION.md).
 * Hessa owns the mission files (src/quest/data/missions/*.ts); this file is
 * the contract they and the engine share. Keep it in step with DIRECTION.md.
 */

/** Bilingual text. `needsNativeReview` marks a team translation Alef must verify. */
export type L = { en: string; ar: string; needsNativeReview?: boolean };

export type SubjectId = 'science' | 'english' | 'math' | 'arabic' | 'social' | 'islamic';
export type Slot = '0-2' | '2-5' | '5-7' | '7-10';

export interface Recovery {
  /** The recovery beat (a student voices the confusion, the teacher refocuses). Team-written: draft. */
  scene: L[];
  /** 'reattempt': play the interaction again; 'choose': a short decision. */
  task: 'reattempt' | 'choose';
  hint?: L;
}

interface Base {
  id: string;
  slot: Slot;
  title: L;
  prompt: L;
  effective: L;
  lessEffective: L;
  recovery: Recovery;
}

export interface Item { id: string; text: L }

export interface MCQ extends Base { kind: 'mcq'; options: Item[]; correct: string }
export interface Order extends Base { kind: 'order'; cards: Item[]; correctOrder: string[] }
export interface DropSlot { options: Item[]; correct: string }
export interface Dropdown extends Base {
  kind: 'dropdown';
  /** The sentence with {1} and {2} where the two menus go. */
  template: L;
  slots: [DropSlot, DropSlot];
}
export interface Match extends Base {
  kind: 'match';
  groups: Item[];
  responses: Item[];
  /** group id → response id */
  pairs: Record<string, string>;
}

export type Challenge = MCQ | Order | Dropdown | Match;

export interface BranchOption { id: string; text: L; effective: boolean; feedback: L }
export interface BranchEvent {
  id: string;
  /** The event as the doc states it. */
  text: L;
  /** The short playable moment (team-written). */
  scene: L[];
  choice?: { prompt: L; options: BranchOption[] };
  draft: true;
}

export interface Mission {
  id: SubjectId;
  grade: number;
  topic: L;
  /** e.g. "The Mystery of Motion" */
  title: L;
  teacher: { id: string; name: L; gender: 'f' | 'm' };
  /** Scene-setting beats, verbatim from the doc. */
  intro: L[];
  /** Passage / situation shown (verbatim). */
  stimulus?: L;
  pathways: boolean;
  challenges: [MCQ, Order, Dropdown, Match];
  /** 4, from the doc. */
  branches: BranchEvent[];
  achievement: L;
}
