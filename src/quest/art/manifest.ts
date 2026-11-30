/**
 * Art manifest (data-driven; docs/quest/art/ART_BRIEF.md §8). Every painted asset is
 * looked up here by subject and beat. Until a subject's production set lands under
 * public/quest/art/ (plates/<subject>/P0-hero.jpg … P6-groups.jpg, frames/<subject>/
 * F03e.jpg … F12.jpg, parts/<ID>/map.json), its beats use Layla's stand-in crops of
 * the retired game's populated scenes (public/art/scenes/L*.jpg, no Toki), exactly as
 * in her mocks. Flip `PRODUCTION[subject]` to true when the set is accepted.
 */
import type { MissionId } from '../data/types';
import { SCENE_STATES } from './scenes.gen';

const BASE = import.meta.env.BASE_URL;

/** A beat of the mission, each with its storyboard plate or frame. */
export type Beat = 'intro' | 'c1' | 'c2' | 'c3' | 'c4' | 'effective' | 'less' | 'recovery' | 'branch' | 'complete';

/** Storyboard mapping (ART_BRIEF §3): beat → plate / frame id. */
const PROD: Record<Beat, string> = {
  intro: 'plates/{s}/P1-wide.jpg', c1: 'plates/{s}/P0-hero.jpg', c2: 'plates/{s}/P4-ots.jpg', c3: 'frames/{s}/F07.jpg', c4: 'plates/{s}/P6-groups.jpg',
  effective: 'frames/{s}/F03e.jpg', less: 'frames/{s}/F03l.jpg', recovery: 'plates/{s}/P2-board.jpg', branch: 'frames/{s}/F06.jpg', complete: 'frames/{s}/F12.jpg',
};
const PRODUCTION: Record<MissionId, boolean> = { math: false, science: false, english: false, arabic: false, social: false, islamic: false };

/** Stand-in crops: [scene, object-position x %, y %]. Maths follows Layla's mocks beat for beat. */
type Crop = [string, number, number];
const STAND_IN: Record<MissionId, Record<Beat, Crop>> = {
  math: { intro: ['L1', 70, 50], c1: ['L5', 62, 50], c2: ['L23', 28, 50], c3: ['L1', 30, 50], c4: ['L3', 50, 50], effective: ['L1', 42, 50], less: ['L1', 24, 60], recovery: ['L5', 40, 45], branch: ['L24', 50, 50], complete: ['L5', 64, 50] },
  science: { intro: ['L21', 60, 50], c1: ['L23', 55, 45], c2: ['L21', 30, 55], c3: ['L2', 40, 55], c4: ['L24', 50, 55], effective: ['L21', 45, 50], less: ['L2', 30, 60], recovery: ['L23', 50, 45], branch: ['L4', 50, 50], complete: ['L23', 60, 50] },
  english: { intro: ['L4', 55, 50], c1: ['L5', 50, 45], c2: ['L22', 40, 55], c3: ['L1', 55, 55], c4: ['L2', 50, 55], effective: ['L4', 40, 50], less: ['L22', 60, 60], recovery: ['L5', 30, 45], branch: ['L3', 50, 50], complete: ['L4', 65, 50] },
  arabic: { intro: ['L1', 60, 50], c1: ['L5', 55, 50], c2: ['L23', 40, 50], c3: ['L1', 30, 50], c4: ['L3', 45, 50], effective: ['L1', 42, 50], less: ['L1', 24, 60], recovery: ['L5', 40, 45], branch: ['L24', 50, 50], complete: ['L5', 64, 50] },
  social: { intro: ['L22', 50, 50], c1: ['L23', 65, 45], c2: ['L22', 30, 55], c3: ['L24', 40, 55], c4: ['L2', 55, 55], effective: ['L22', 45, 50], less: ['L24', 30, 60], recovery: ['L23', 55, 45], branch: ['L3', 40, 50], complete: ['L23', 70, 50] },
  islamic: { intro: ['L24', 55, 50], c1: ['L21', 60, 45], c2: ['L4', 40, 55], c3: ['L22', 45, 55], c4: ['L3', 55, 55], effective: ['L24', 45, 50], less: ['L22', 30, 60], recovery: ['L21', 50, 45], branch: ['L2', 50, 50], complete: ['L21', 65, 50] },
};

/* ---------- scene states (Kandil 2026-11-30) ----------
 * One painted classroom per subject (public/quest/art/scenes/<subject>/s0-*.jpg) and Gemini edits of it,
 * one per story state (s1-alya-hand.jpg, …). The room, camera and other students are identical between
 * states, so a beat change crossfades only the changed region (its mask, from tools/quest/scene-masks.mjs).
 * A beat maps to one state, or to a short sequence (`at` = seconds into the beat). `focus` is the cast
 * member the change is about: the camera, the glow and that person's speech bubble aim at the region.
 * A beat with no state, or a state whose image isn't in the folder yet, falls back to the stand-in plate. */
export type CastSlot = 'teacher' | 'A' | 'B' | 'C' | 'D';
export interface SceneBeat { state: string; focus?: CastSlot; at?: number }
export interface PlateState { id: string; mask: string | null; focus: [number, number, number, number] | null; iw: number; ih: number; who?: CastSlot }
export interface Plate { src: string; x: number; y: number; standIn: boolean; state?: PlateState }

type BeatKey = Beat | `${'c1' | 'c2' | 'c3' | 'c4'}:${'effective' | 'less' | 'recovery'}`;
const SCENE_BEATS: Partial<Record<MissionId, Partial<Record<BeatKey, SceneBeat[]>>>> = {
  math: {
    intro: [{ state: 's0-base' }], c1: [{ state: 's0-base' }], c2: [{ state: 's0-base' }], c4: [{ state: 's0-base' }],
    // the hero moment: x + 5 = 12 → 17. The class is still, then Alya's hand goes up.
    c3: [{ state: 's0-base' }, { state: 's1-alya-hand', focus: 'A', at: 1.2 }],
    'c3:less': [{ state: 's1-alya-hand', focus: 'A' }],
    'c3:recovery': [{ state: 's1-alya-hand', focus: 'A' }],
    effective: [{ state: 's0-base' }], less: [{ state: 's0-base' }], recovery: [{ state: 's0-base' }],
    branch: [{ state: 's0-base' }], complete: [{ state: 's0-base' }],
  },
};
/** All the states of a subject's scene share one framing, so a state change never moves the room. */
const SCENE_FRAME = { x: 50, y: 46 };

/** The state sequence of a beat (challenge-specific first), or undefined when the art isn't there. */
export function sceneSteps(subject: MissionId, beat: Beat, ch?: 'c1' | 'c2' | 'c3' | 'c4'): SceneBeat[] | undefined {
  const m = SCENE_BEATS[subject];
  const folder = SCENE_STATES[subject];
  if (!m || !folder) return undefined;
  const steps = (ch && (beat === 'effective' || beat === 'less' || beat === 'recovery') ? m[`${ch}:${beat}` as BeatKey] : undefined) ?? m[beat];
  return steps && steps.every((s) => folder.states[s.state]) ? steps : undefined;
}

export function plate(subject: MissionId, beat: Beat, ch?: 'c1' | 'c2' | 'c3' | 'c4', step = 0): Plate {
  if (PRODUCTION[subject]) return { src: BASE + 'quest/art/' + PROD[beat].replace('{s}', subject), x: 50, y: 50, standIn: false };
  const steps = sceneSteps(subject, beat, ch);
  if (steps) {
    const s = steps[Math.min(step, steps.length - 1)];
    const folder = SCENE_STATES[subject];
    const info = folder.states[s.state];
    return {
      src: `${BASE}quest/art/scenes/${subject}/${s.state}.jpg`, x: SCENE_FRAME.x, y: SCENE_FRAME.y, standIn: true,
      state: { id: s.state, mask: info.mask ? `${BASE}quest/art/scenes/${subject}/${info.mask}` : null, focus: info.focus, iw: folder.w, ih: folder.h, who: s.focus },
    };
  }
  const [scene, x, y] = STAND_IN[subject][beat];
  return { src: BASE + 'art/scenes/' + scene + '.jpg', x, y, standIn: true };
}
/**
 * Match group tiles: the cast member's painted bust (parts/<S-ID>/bust.png) once the subject's set is
 * accepted; until then null, and the UI draws a class-colour initial disc. Never a crop from a shared scene.
 */
const SUBJ_CODE: Record<MissionId, string> = { science: 'SCI', english: 'ENG', math: 'MAT', arabic: 'ARA', social: 'SOC', islamic: 'ISL' };
export const bust = (subject: MissionId, who: 'A' | 'B' | 'C' | 'D' | 'teacher'): string | undefined =>
  PRODUCTION[subject] && who !== 'teacher' ? `${BASE}quest/art/parts/S-${SUBJ_CODE[subject]}-${who}/bust.png` : undefined;
export const campusPlate =(): Plate => ({ src: BASE + 'art/map/background.jpg', x: 50, y: 30, standIn: true });

/** Rig parts (parts/<ID>/map.json) per cast member once sliced; empty = the SVG stand-in (?rigs=1 only). */
export const RIG_MAPS: Partial<Record<string, string>> = {};

export interface Look {
  skin: string; outfit: string; outfitShade: string; trousers?: string; long?: boolean;
  headwear: 'hijab' | 'ghutra' | 'hair-short' | 'hair-long'; headwearColour?: string; hair?: string; lanyard?: boolean; prop?: 'tablet';
}

export interface Classroom {
  /** Subject accent (STYLE_GUIDE §2 subject medallions) and its icon. */
  accent: string;
  icon: string;
  /** Cast (CHARACTER_BIBLE): A = the voice, B = quiet right, C = reacher, D = listener. */
  cast: { A: { en: string; ar: string }; B: { en: string; ar: string }; C: { en: string; ar: string }; D: { en: string; ar: string } };
  /** C3 mini-whiteboards (verbatim from the doc, per CHARACTER_BIBLE), A then B. */
  boards?: [string, string];
  boardRims?: [string, string];
  teacher: Look;
  students: Look[];
}

const skin = ['#e9b98f', '#d9a47b', '#c98d63', '#f0c7a0', '#b8784f'];
const boy = (i: number): Look => ({ skin: skin[i % 5], outfit: '#f7f5f0', outfitShade: '#e6e1d6', trousers: '#4a4a5a', headwear: 'ghutra', headwearColour: '#ffffff' });
const girl = (i: number): Look => ({ skin: skin[(i + 2) % 5], outfit: '#5b5872', outfitShade: '#4a475f', long: true, headwear: 'hijab', headwearColour: '#ffffff' });
const ms = (outfit: string, scarf: string): Look => ({ skin: '#e2ae86', outfit, outfitShade: shade(outfit), long: true, headwear: 'hijab', headwearColour: scarf, lanyard: true, prop: 'tablet' });
const mr = (): Look => ({ skin: '#d29c74', outfit: '#fbfaf6', outfitShade: '#ebe7de', long: true, headwear: 'ghutra', headwearColour: '#ffffff', lanyard: true, prop: 'tablet' });
function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.round(v * 0.82));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, '0')).join('');
}
const n = (en: string, ar: string) => ({ en, ar });
const girls = (a: number) => [girl(a), girl(a + 1), girl(a + 2), girl(a + 3)];
const boys = (a: number) => [boy(a), boy(a + 1), boy(a + 2), boy(a + 3)];

export const ROOMS: Record<MissionId, Classroom> = {
  science: { accent: '#008c8a', icon: 'beaker', cast: { A: n('Saeed', 'سعيد'), B: n('Rashid', 'راشد'), C: n('Hamdan', 'حمدان'), D: n('Yousef', 'يوسف') }, teacher: mr(), students: boys(0) },
  english: { accent: '#3e6fb8', icon: 'books', cast: { A: n('Latifa', 'لطيفة'), B: n('Reem', 'ريم'), C: n('Maitha', 'ميثاء'), D: n('Shamma', 'شمّة') }, teacher: { skin: '#f0c7a0', outfit: '#3e6fb8', outfitShade: '#335c99', long: true, headwear: 'hair-long', hair: '#6b4a2b', lanyard: true, prop: 'tablet' }, students: girls(1) },
  math: { accent: '#4b2e83', icon: 'scale', cast: { A: n('Alya', 'علياء'), B: n('Dana', 'دانة'), C: n('Shaikha', 'شيخة'), D: n('Meera', 'ميرة') }, boards: ['x + 5 = 12\nx = 17', 'x + 5 = 12\nx = 7'], boardRims: ['#e8873a', '#3e6fb8'], teacher: ms('#4b2e83', '#2f1d55'), students: girls(0) },
  arabic: { accent: '#7a3e8e', icon: 'page', cast: { A: n('Moza', 'موزة'), B: n('Amna', 'آمنة'), C: n('Hind', 'هند'), D: n('Salama', 'سلامة') }, boards: ['الأشجار تنقّي الهواء', '…؟'], boardRims: ['#e8873a', '#3e6fb8'], teacher: ms('#5b2a4c', '#3a1a31'), students: girls(3) },
  social: { accent: '#b5832c', icon: 'map', cast: { A: n('Sultan', 'سلطان'), B: n('Obaid', 'عبيد'), C: n('Faisal', 'فيصل'), D: n('Humaid', 'حميد') }, teacher: mr(), students: boys(2) },
  islamic: { accent: '#2e7d5b', icon: 'star8', cast: { A: n('Majid', 'ماجد'), B: n('Ali', 'علي'), C: n('Hamad', 'حمد'), D: n('Abdulla', 'عبدالله') }, teacher: mr(), students: boys(4) },
};

export const OUTFITS: Record<string, string> = { 'outfit-classic': '', 'outfit-teal': '#008c8a', 'outfit-lilac': '#8b6cc4', 'outfit-sand': '#b08a5a' };
export const withOutfit = (l: Look, id?: string): Look => (id && OUTFITS[id] ? { ...l, outfit: OUTFITS[id], outfitShade: shade(OUTFITS[id]) } : l);
