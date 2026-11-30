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
/** `beat` (intro only): the state applies from that intro line on. `at`: seconds into a challenge's show beat. */
export interface SceneBeat { state: string; focus?: CastSlot; at?: number; beat?: number }
type Box = [number, number, number, number];
export interface PlateState { id: string; mask: string | null; focus: Box | null; iw: number; ih: number; who?: CastSlot; board?: { screen: Box; safe: Box } }
export interface Plate { src: string; x: number; y: number; standIn: boolean; state?: PlateState }

type Ch = 'c1' | 'c2' | 'c3' | 'c4';
type BeatKey = Beat | 'recovered' | `${Ch}:${'effective' | 'less' | 'recovery' | 'recovered'}`;
/**
 * Maths, Ms. Sara (Kandil 2026-11-30): one class journey on six states of one painted room.
 *  s0-base the class · s1-alya-hand Alya raises her hand · s2-sara-asks Ms. Sara turns to Alya, open palm ·
 *  s3-alya-unsure Alya bites her marker, Ms. Sara listens · s4-alya-oops Alya realises · s5-board Ms. Sara
 *  points at the glowing board, the class attentive, Alya proud.
 */
const SCENE_BEATS: Partial<Record<MissionId, Partial<Record<BeatKey, SceneBeat[]>>>> = {
  math: {
    // the bell, then the learning intention on the board
    intro: [{ state: 's0-base' }, { state: 's5-board', focus: 'teacher', beat: 1 }],
    c1: [{ state: 's0-base', focus: 'teacher' }],
    // the prerequisite problem on the board; students respond
    c2: [{ state: 's5-board', focus: 'teacher' }, { state: 's1-alya-hand', focus: 'A', at: 1.0 }, { state: 's2-sara-asks', focus: 'teacher', at: 2.1 }],
    // the hero moment: x + 5 = 12 → 17. Alya's hand goes up, Ms. Sara asks, Alya is unsure, then realises
    c3: [{ state: 's1-alya-hand', focus: 'A' }, { state: 's2-sara-asks', focus: 'teacher', at: 0.9 }, { state: 's3-alya-unsure', focus: 'A', at: 1.8 }, { state: 's4-alya-oops', focus: 'A', at: 2.7 }],
    c4: [{ state: 's0-base', focus: 'teacher' }],
    effective: [{ state: 's5-board', focus: 'teacher' }],
    less: [{ state: 's3-alya-unsure', focus: 'A' }],
    recovery: [{ state: 's3-alya-unsure', focus: 'A' }],
    recovered: [{ state: 's5-board', focus: 'A' }],
    'c3:less': [{ state: 's4-alya-oops', focus: 'A' }],
    branch: [{ state: 's1-alya-hand', focus: 'A' }],
    complete: [{ state: 's5-board', focus: 'teacher' }],
  },
};
/** Where each person is in a state (image fractions), when the generated focus (largest changed blob) isn't them. */
const PEOPLE: Partial<Record<MissionId, Record<string, Partial<Record<CastSlot, Box>>>>> = {
  math: {
    's0-base': { teacher: [0.265, 0.405, 0.16, 0.235], A: [0.445, 0.515, 0.17, 0.17] },
    's1-alya-hand': { teacher: [0.265, 0.405, 0.16, 0.235], A: [0.4487, 0.4667, 0.1563, 0.16] },
    's2-sara-asks': { teacher: [0.27, 0.405, 0.22, 0.235], A: [0.445, 0.515, 0.17, 0.17] },
    's3-alya-unsure': { teacher: [0.265, 0.405, 0.16, 0.235], A: [0.43, 0.515, 0.19, 0.18] },
    's4-alya-oops': { teacher: [0.265, 0.405, 0.16, 0.235], A: [0.45, 0.5, 0.17, 0.17] },
    's5-board': { teacher: [0.255, 0.4, 0.21, 0.21], A: [0.45, 0.5, 0.17, 0.19] },
  },
};
/**
 * The painted screen's rect (image fractions) for live board content (AI-drawn text garbles, so the game
 * renders it): `screen` is the whole board; `safe` per state keeps text clear of hands and heads.
 */
export interface SceneBoard { screen: Box; safe: Record<string, Box>; content: { intention: { en: string; ar: string }; equation: string; solution: string } }
export const SCENE_BOARD: Partial<Record<MissionId, SceneBoard>> = {
  math: {
    screen: [0.374, 0.425, 0.32, 0.133],
    // s5: Ms. Sara's pointing hand covers the left edge; elsewhere heads overlap the bottom edge from y ≈ .525
    safe: { 's5-board': [0.463, 0.429, 0.223, 0.092], default: [0.392, 0.432, 0.284, 0.088] },
    content: { intention: { en: 'Solve one-step equations', ar: 'حلّ معادلات بخطوة واحدة' }, equation: 'x + 5 = 12', solution: 'x = 7' },
  },
};
/** All the states of a subject's scene share one framing, so a state change never moves the room. */
const SCENE_FRAME = { x: 50, y: 0 };

/** The state sequence of a beat (challenge-specific first), or undefined when the art isn't there. */
export function sceneSteps(subject: MissionId, beat: Beat, ch?: Ch, recovered = false): SceneBeat[] | undefined {
  const m = SCENE_BEATS[subject];
  const folder = SCENE_STATES[subject];
  if (!m || !folder) return undefined;
  const k = recovered ? 'recovered' : beat;
  const steps = (ch && (k === 'effective' || k === 'less' || k === 'recovery' || k === 'recovered') ? m[`${ch}:${k}` as BeatKey] : undefined) ?? m[k as BeatKey];
  return steps && steps.every((s) => folder.states[s.state]) ? steps : undefined;
}
export const hasScene = (subject: MissionId) => !!SCENE_STATES[subject] && !!SCENE_BEATS[subject];
export const sceneAspect = (subject: MissionId) => { const f = SCENE_STATES[subject]; return f ? f.h / f.w : 0; };

export function plate(subject: MissionId, beat: Beat, ch?: Ch, step = 0, recovered = false): Plate {
  if (PRODUCTION[subject]) return { src: BASE + 'quest/art/' + PROD[beat].replace('{s}', subject), x: 50, y: 50, standIn: false };
  const steps = sceneSteps(subject, beat, ch, recovered);
  if (steps) {
    const s = steps[Math.min(step, steps.length - 1)];
    const folder = SCENE_STATES[subject];
    const info = folder.states[s.state];
    const person = s.focus ? PEOPLE[subject]?.[s.state]?.[s.focus] : undefined;
    const b = SCENE_BOARD[subject];
    return {
      src: `${BASE}quest/art/scenes/${subject}/${s.state}.jpg`, x: SCENE_FRAME.x, y: SCENE_FRAME.y, standIn: true,
      state: {
        id: s.state, mask: info.mask ? `${BASE}quest/art/scenes/${subject}/${info.mask}` : null, focus: person ?? info.focus, iw: folder.w, ih: folder.h, who: s.focus,
        board: b ? { screen: b.screen, safe: b.safe[s.state] ?? b.safe.default } : undefined,
      },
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
/** The single-file preview embeds its pictures as data URIs (tools/quest/inline-single.mjs). */
const embedded = (p: string) => (window as unknown as { __QUEST_ART?: Record<string, string> }).__QUEST_ART?.[p] ?? BASE + p;
export const campusPlate = (): Plate => ({ src: embedded('art/map/background.jpg'), x: 50, y: 30, standIn: true });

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
