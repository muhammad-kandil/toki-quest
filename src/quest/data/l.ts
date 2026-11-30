import type { Choice, L } from './types';

/**
 * String helpers. The flags say where each side comes from:
 *  - src():   both sides appear in the Alef docs / team direction (no review).
 *  - tr():    the authoring side is verbatim from the docs; the other side is a
 *             team translation (needsNativeReview).
 *  - draft(): team-written in both languages (draft + needsNativeReview).
 * Authoring side: Arabic for 'arabic' and 'islamic', English for the others.
 */
export const src = (en: string, ar: string): L => ({ en, ar });
export const tr = (en: string, ar: string): L => ({ en, ar, needsNativeReview: true });
export const draft = (en: string, ar: string): L => ({ en, ar, needsNativeReview: true, draft: true });

/** Team-written cinematic lines. */
export const lines = (...pairs: [string, string][]): L[] => pairs.map((p) => draft(...p));

/** A two- or three-option playable decision (team-written). */
export const choice = (
  prompt: [string, string],
  options: [id: string, effective: boolean, text: [string, string], feedback: [string, string]][],
): Choice => ({
  prompt: draft(...prompt),
  options: options.map(([id, effective, text, feedback]) => ({
    id,
    effective,
    text: draft(...text),
    feedback: draft(...feedback),
  })),
});
