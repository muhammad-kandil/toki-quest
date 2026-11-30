/**
 * Scene-first rooms (docs/quest/mock/SCENE_FIRST.md): one painted classroom per subject, shown
 * full screen, in a set of painted states. Everything is in IMAGE pixels of the painting.
 *
 * Per state: the file, each character's head (bubbles and the decision ring anchor here, and the
 * camera aims here), and the board rect (live text is drawn there, never over people; `lit` =
 * the board is bright, so the text is dark-on-light instead of glowing).
 *
 * A state that is named in a script but not in the table (art still being painted) falls back to
 * s0, so a script can name a state before its painting lands. Heads are measured per state.
 */
import type { MissionId } from '../data/types';

export type Who = 'sara' | 'alya' | 'dana' | 'shaikha' | 'meera';
export type XY = [number, number];
/** [x, y, w, h] in image px. */
export type Rect = [number, number, number, number];

export interface SceneState {
  state: string;
  heads: Partial<Record<Who, XY>>;
  /** Where live text may go on the main board (clear of every head); null = no main-board text in this state. */
  board: Rect | null;
  lit?: boolean;
  /** Mini-whiteboards held up to the camera (blank in the painting): the game writes the answers on them. */
  minis?: { rect: Rect; text: string; who?: Who }[];
}

export interface Room {
  dir: string;
  w: number;
  h: number;
  states: Record<string, SceneState>;
  /** Camera presets [x, y, zoom, anchor?]: a point of the painting, how far to push in, where it lands vertically. */
  cams: Record<string, CamPoint>;
  /** Push-in per character (the camera aims just below the head). */
  zoom: Partial<Record<Who, number>>;
}

/*
 * Maths heads: face centres measured per state on the full 896×1200 paintings (people shift a
 * little between edits). Board rects: the dark board's free band (the approved mock's rect), the
 * lit board's free area right of Ms. Sara's hand (s5), and the band right of Ms. Sara when she
 * stands in front of the board (s10, s11).
 */
const BOARD: Rect = [436, 552, 178, 58];
type H = Record<Who, XY>;
const h = (sara: XY, alya: XY, dana: XY, meera: XY, shaikha: XY): H => ({ sara, alya, dana, meera, shaikha });
const st = (state: string, heads: H, o: Partial<SceneState> = {}): SceneState => ({ state, heads, board: o.board === undefined ? BOARD : o.board, lit: o.lit, minis: o.minis });

export const ROOMS: Partial<Record<MissionId, Room>> = {
  math: {
    dir: 'quest/art/scenes/math',
    w: 896,
    h: 1200,
    states: {
      's0-base': st('s0-base', h([305, 535], [492, 665], [220, 718], [88, 685], [668, 695])),
      's1-alya-hand': st('s1-alya-hand', h([305, 535], [490, 670], [222, 720], [88, 685], [668, 690])),
      's2-sara-asks': st('s2-sara-asks', h([325, 545], [490, 670], [220, 718], [88, 685], [668, 695])),
      's3-alya-unsure': st('s3-alya-unsure', h([320, 555], [488, 670], [220, 718], [88, 685], [668, 695])),
      's4-alya-oops': st('s4-alya-oops', h([318, 545], [482, 670], [220, 718], [88, 685], [668, 695])),
      's5-board': st('s5-board', h([312, 555], [495, 670], [220, 718], [88, 685], [668, 695]), { board: [428, 522, 186, 92], lit: true }),
      's6-bell-chatter': st('s6-bell-chatter', h([325, 545], [490, 670], [220, 720], [85, 685], [665, 695])),
      's7-class-lost': st('s7-class-lost', h([318, 545], [488, 670], [222, 715], [80, 685], [665, 695])),
      's8-think-time': st('s8-think-time', h([318, 545], [478, 670], [230, 715], [85, 685], [668, 685])),
      // boards up: Alya's mini-whiteboard covers the main board's band, so the main board stays clear
      's9-boards-up': st('s9-boards-up', h([318, 540], [490, 670], [225, 720], [92, 700], [668, 700]), {
        board: null,
        minis: [
          { rect: [447, 557, 78, 57], text: '17', who: 'alya' },
          { rect: [66, 582, 62, 54], text: '7', who: 'meera' },
          { rect: [585, 609, 60, 40], text: 'x = 7' },
          { rect: [767, 610, 52, 36], text: '7' },
        ],
      }),
      's10-pair-talk': st('s10-pair-talk', h([420, 565], [512, 680], [225, 720], [85, 685], [655, 700]), { board: [478, 530, 136, 60] }),
      's11-sara-helps-meera': st('s11-sara-helps-meera', h([398, 620], [512, 695], [222, 715], [85, 685], [665, 705]), { board: [462, 535, 150, 60] }),
    },
    cams: {
      // wide = the class row (heads ≈ y 680) high in the frame, the ceiling cropped
      // (the floor clamp holds the heads at ≈ 46% of a 390×844 screen; lower on taller ones)
      wide: [445, 680, 1.25, 0.38],
      class: [445, 680, 1.25, 0.38],
      board: [470, 600, 1.55],
      // Ms. Sara at the board: her and the whole board in one frame
      teach: [420, 600, 1.35],
      // the decision frame: the class and Ms. Sara's ring in the top part, above the choices
      decide: [410, 650, 1.3, 0.3],
      top: [445, 680, 1.25, 0.38],
    },
    zoom: { sara: 1.55, alya: 1.55, dana: 1.45, shaikha: 1.55, meera: 1.45 },
  },
};

export const hasSceneFirst = (id: MissionId) => !!ROOMS[id];

/** The state as painted, or s0 while its painting is still on the way. */
export function stateOf(room: Room, id: string): SceneState {
  return room.states[id] ?? room.states['s0-base'] ?? Object.values(room.states)[0];
}

/** The image of a state: an embedded data URI in the single-file preview, else the public file. */
export function srcOf(room: Room, s: SceneState): string {
  const embedded = (window as unknown as { __QUEST_ART?: Record<string, string> }).__QUEST_ART;
  const key = `${room.dir}/${s.state}.jpg`;
  return embedded?.[key] ?? `${import.meta.env.BASE_URL}${key}`;
}

/** [x, y, zoom, anchor?] in image px; anchor = where the point lands (fraction of the screen height). */
export type CamPoint = [number, number, number, number?];
/** Push-in cap: 896 px art goes soft beyond this, and the class is lost. */
export const MAX_ZOOM = 1.55;

/**
 * A camera target: a preset name, a character ("alya": aims just below the head), a two-shot of two
 * characters who interact ("sara+alya", "dana+meera": both heads in frame), or [x, y, zoom].
 */
export type Cam = string | CamPoint;
export function camPoint(room: Room, s: SceneState, cam: Cam): CamPoint {
  const cap = (p: CamPoint): CamPoint => [p[0], p[1], Math.min(MAX_ZOOM, p[2]), p[3]];
  if (Array.isArray(cam)) return cap(cam);
  if (room.cams[cam]) return cap(room.cams[cam]);
  const pair = cam.split('+') as Who[];
  if (pair.length === 2) {
    const a = s.heads[pair[0]], b = s.heads[pair[1]];
    if (a && b) return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40, 1.35];
  }
  const h = s.heads[cam as Who];
  if (h) return cap([h[0], h[1] + 28, room.zoom[cam as Who] ?? MAX_ZOOM]);
  return room.cams.wide;
}

/**
 * Cover-fit + push-in, clamped so the painting always covers the screen (rule 2).
 * `anchor` is where the point lands vertically (fraction of the viewport height).
 */
export function camTransform(room: Room, p: CamPoint, vw: number, vh: number, anchor = 0.42) {
  const s = Math.max(vw / room.w, vh / room.h);
  const S = s * p[2];
  let tx = vw / 2 - p[0] * S;
  let ty = vh * (p[3] ?? anchor) - p[1] * S;
  tx = Math.min(0, Math.max(vw - room.w * S, tx));
  ty = Math.min(0, Math.max(vh - room.h * S, ty));
  return { tx, ty, S };
}
