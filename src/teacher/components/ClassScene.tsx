/**
 * The classroom, as one reusable flat-vector SVG scene in the style of Alef's
 * prototype (docs/design/storyboards/prototype-start.png): window with a
 * skyline, the board, pale back rows, three students at the front desks
 * (Ahmed blue, Sara teal, Omar yellow), Ms. Mariam in a purple abaya, her desk
 * with the laptop, the bookshelf. A 2:1 frame (800 × 400).
 *
 * Layers and states: a soft highlight or a speaking ring per student, a
 * one-off pulse, speech / thought bubbles (dots only: no words in the art, so
 * both languages stay live), board content swaps, and a camera
 * (push-in / drift / pull-back) applied as a CSS transform on the wrapper.
 * Used by the scenario scenes, the session screen and the cinematics; it
 * replaces the painted pictures and the old fallback picture entirely.
 */
import type { CSSProperties, ReactNode } from 'react';
import type { SceneObject, Student } from '../types';

/** Where things are, in % of the 2:1 frame. Hotspots use these so the rings sit on the art. */
export const SCENE_SPOTS: Record<string, { x: number; y: number }> = {
  // tap discs sit above each student's head, centred on the figure (never on the face, never between two students)
  ahmed: { x: 17.5, y: 47 },
  sara: { x: 36.5, y: 47 },
  omar: { x: 55.5, y: 47 },
  teacher: { x: 77.5, y: 60 },
  board: { x: 66, y: 25.5 },
  laptop: { x: 89, y: 72 },
  bookshelf: { x: 91, y: 30 },
  window: { x: 15.5, y: 22 },
};

/** Student name labels: centred under each figure, under the desk edge (layout review L-01). */
export const SCENE_LABELS: Record<string, { x: number; y: number }> = {
  ahmed: { x: 17.5, y: 91 },
  sara: { x: 36.5, y: 91 },
  omar: { x: 55.5, y: 91 },
};

/** Put a scenario's students and objects on the scene's spots (positions in content were for painted art). */
export function onScene<T extends Student | SceneObject>(list: T[]): T[] {
  return list.map((x) => (SCENE_SPOTS[x.id] ? { ...x, x: SCENE_SPOTS[x.id].x, y: SCENE_SPOTS[x.id].y } : x));
}

const STUDENT_X: Record<string, number> = { ahmed: 140, sara: 292, omar: 444 };

export type Board = 'task' | 'evidence' | 'plan' | 'off';
export type Camera = 'none' | 'push5' | 'push135' | 'drift' | 'pull' | 'settle';

export interface ClassSceneProps {
  /** Which students sit at the front desks (in order ahmed, sara, omar). */
  students?: string[];
  /** Show the students (false = empty desks before the bell). */
  people?: boolean;
  teacher?: boolean;
  /** Ms. Mariam walks between the desks (END-A). */
  teacherWalk?: boolean;
  lit?: string[];
  speaker?: string | null;
  pulse?: string[];
  /** Each student's expression (from their current state). */
  moods?: Record<string, Mood>;
  /** The student reacting to the decision just made (a short pose change). */
  react?: string | null;
  thinking?: boolean;
  board?: Board;
  /** The board lights up (OPEN-01). */
  boardOn?: boolean;
  /** A small group working at the front (END-D). */
  group?: boolean;
  camera?: Camera;
  /** Seconds for the camera move. */
  seconds?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export type Mood = 'good' | 'mixed' | 'poor';

function Student({ id, x, lit, speaking, pulse, delay, mood, react }: { id: string; x: number; lit: boolean; speaking: boolean; pulse: boolean; delay: number; mood?: Mood; react?: boolean }) {
  const anim = { animationDelay: delay + 's', WebkitAnimationDelay: delay + 's' } as CSSProperties;
  return (
    <g className={'ts-cls__kid ts-cls__kid--' + id + (lit ? ' is-lit' : '') + (speaking ? ' is-speaking' : '') + (pulse ? ' is-pulse' : '') + (react ? ' is-react' : '')} data-fig={id} data-mood={mood ?? 'mixed'}>
      <ellipse className="ts-cls__glow" cx={x} cy="290" rx="62" ry="70" />
      <circle className="ts-cls__ring" cx={x} cy="292" r="48" style={pulse ? anim : undefined} />
      {/* body */}
      <path className="ts-cls__shirt" d={`M${x - 24} 345 V300 Q${x - 24} 284 ${x} 284 Q${x + 24} 284 ${x + 24} 300 V345 Z`} />
      {id === 'sara' && <path className="ts-cls__scarf" d={`M${x - 19} 268 Q${x - 19} 238 ${x} 238 Q${x + 19} 238 ${x + 19} 268 L${x + 20} 290 Q${x} 298 ${x - 20} 290 Z`} />}
      <circle className="ts-cls__skin" cx={x} cy="264" r={id === 'sara' ? 13 : 16} />
      {id !== 'sara' && <path className="ts-cls__hair" d={`M${x - 16} 262 Q${x - 17} 245 ${x} 245 Q${x + 17} 245 ${x + 16} 262 Q${x + 10} 252 ${x} 253 Q${x - 10} 252 ${x - 16} 262 Z`} />}
      {/* face: eyes + a mouth that shows the student's state (expression is evidence) */}
      <circle className="ts-cls__eye" cx={x - 5} cy="263" r="1.7" />
      <circle className="ts-cls__eye" cx={x + 5} cy="263" r="1.7" />
      <path className="ts-cls__mouth" d={mood === 'good' ? `M${x - 5} 269 Q${x} 274 ${x + 5} 269` : mood === 'poor' ? `M${x - 5} 272 Q${x} 267 ${x + 5} 272` : `M${x - 4} 270.5 H${x + 4}`} />
      {id === 'ahmed' && <rect className="ts-cls__pencil" x={x + 18} y="338" width="26" height="6" rx="2" />}
      {id === 'sara' && <rect className="ts-cls__paper" x={x - 12} y="334" width="26" height="12" rx="2" />}
      {speaking && (
        <g className="ts-cls__bubble">
          <path d={`M${x - 28} 196 h56 a10 10 0 0 1 10 10 v14 a10 10 0 0 1 -10 10 h-22 l-6 9 l-6 -9 h-22 a10 10 0 0 1 -10 -10 v-14 a10 10 0 0 1 10 -10 z`} />
          <circle cx={x - 12} cy="213" r="3.5" /><circle cx={x} cy="213" r="3.5" /><circle cx={x + 12} cy="213" r="3.5" />
        </g>
      )}
    </g>
  );
}

export function ClassScene({
  students = ['ahmed', 'sara', 'omar'], people = true, teacher = true, teacherWalk = false, lit = [], speaker = null, pulse = [],
  thinking = false, board = 'task', boardOn = false, group = false, camera = 'none', seconds = 8, label, className = '', style, children,
  moods = {}, react = null,
}: ClassSceneProps) {
  const camStyle: CSSProperties = { animationDuration: seconds + 's', WebkitAnimationDuration: seconds + 's' } as CSSProperties;
  return (
    <div className={'ts-cls ' + className} style={style} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <div className={'ts-cls__cam ts-cam--' + camera} style={camStyle}>
        <svg className="ts-cls__svg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
          {/* wall and floor */}
          <rect className="ts-cls__wall" x="0" y="0" width="800" height="400" />
          <rect className="ts-cls__floor" x="0" y="300" width="800" height="100" />
          <rect className="ts-cls__skirt" x="0" y="298" width="800" height="5" />
          <path className="ts-cls__floorline" d="M0 352 H800 M0 382 H800" />
          {/* window with skyline */}
          <rect className="ts-cls__wframe" x="40" y="38" width="168" height="150" rx="8" />
          <rect className="ts-cls__glass" x="50" y="48" width="148" height="130" />
          <circle className="ts-cls__sun" cx="160" cy="80" r="15" />
          <path className="ts-cls__city" d="M58 178 V140 H82 V118 H96 V178 Z M118 178 V128 H130 V178 Z M140 178 V146 H170 V178 Z" />
          <path className="ts-cls__mullion" d="M124 48 V178 M50 112 H198" />
          {/* board */}
          <g className={'ts-cls__board' + (boardOn ? ' is-on' : '')}>
            <rect className="ts-cls__bframe" x="262" y="30" width="290" height="170" rx="8" />
            <rect className="ts-cls__screen" x="274" y="42" width="266" height="146" rx="4" />
            <rect className="ts-cls__stand" x="398" y="200" width="18" height="14" />
            {board === 'task' && (
              <g className="ts-cls__bcontent">
                <rect className="ts-cls__bar" x="292" y="60" width="128" height="11" rx="5.5" />
                <rect className="ts-cls__bline" x="292" y="82" width="90" height="6" rx="3" />
                <rect className="ts-cls__bline" x="292" y="96" width="66" height="6" rx="3" />
                <rect className="ts-cls__scale" x="404" y="160" width="100" height="10" rx="3" />
                <rect className="ts-cls__scalemark" x="470" y="163" width="22" height="4" rx="2" />
                <path className="ts-cls__beaker" d="M422 112 V156 H486 V112" />
                <rect className="ts-cls__water" x="425" y="124" width="58" height="30" />
                <g className="ts-cls__dots"><circle cx="434" cy="132" r="2.4" /><circle cx="452" cy="128" r="2.4" /><circle cx="470" cy="134" r="2.4" /><circle cx="442" cy="146" r="2.4" /><circle cx="462" cy="144" r="2.4" /><circle cx="476" cy="148" r="2.4" /></g>
                <path className="ts-cls__spoon" d="M462 110 L494 92" />
                <ellipse className="ts-cls__spoonhead" cx="458" cy="112" rx="9" ry="5" />
              </g>
            )}
            {board === 'plan' && (
              <g className="ts-cls__bcontent ts-cls__plan">
                <rect className="ts-cls__paper" x="340" y="56" width="132" height="118" rx="3" transform="rotate(-3 406 115)" />
                <path className="ts-cls__planlines" d="M356 84 H452 M356 102 H440 M356 120 H452 M356 138 H428" transform="rotate(-3 406 115)" />
                <circle className="ts-cls__pin" cx="404" cy="62" r="6" />
                <rect className="ts-cls__sticky" x="458" y="132" width="34" height="30" rx="2" transform="rotate(6 475 147)" />
              </g>
            )}
            {board === 'evidence' && (
              <g className="ts-cls__bcontent">
                <rect className="ts-cls__bar" x="292" y="60" width="96" height="11" rx="5.5" />
                <path className="ts-cls__beaker" d="M300 102 V150 H350 V102" />
                <rect className="ts-cls__water" x="303" y="118" width="44" height="30" />
                <path className="ts-cls__spoon" d="M376 126 H420 M410 116 L422 126 L410 136" />
                <path className="ts-cls__beaker" d="M446 102 V150 H496 V102" />
                <rect className="ts-cls__water" x="449" y="114" width="44" height="34" />
                <g className="ts-cls__dots"><circle cx="458" cy="124" r="2.2" /><circle cx="472" cy="132" r="2.2" /><circle cx="484" cy="122" r="2.2" /><circle cx="462" cy="140" r="2.2" /><circle cx="480" cy="142" r="2.2" /></g>
                <rect className="ts-cls__scale" x="290" y="156" width="70" height="8" rx="3" />
                <rect className="ts-cls__scale" x="436" y="156" width="70" height="8" rx="3" />
              </g>
            )}
          </g>
          {/* back rows */}
          <g className="ts-cls__back">
            {[208, 268, 328, 388, 448, 508].map((x) => (
              <g key={x}><circle cx={x} cy="238" r="11" /><path d={`M${x - 16} 284 V264 Q${x - 16} 252 ${x} 252 Q${x + 16} 252 ${x + 16} 264 V284 Z`} /></g>
            ))}
            <rect x="180" y="280" width="356" height="10" rx="3" />
          </g>
          {/* bookshelf */}
          <g className="ts-cls__shelf">
            <rect className="ts-cls__plate" x="716" y="54" width="60" height="10" rx="2" />
            <rect className="ts-cls__case" x="700" y="64" width="96" height="232" rx="6" />
            <path className="ts-cls__planks" d="M706 132 H790 M706 200 H790 M706 266 H790" />
            {[[0, 'a'], [1, 'b'], [2, 'c']].map(([row]) => {
              const y = 76 + (row as number) * 68;
              return [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <rect key={`${row}-${i}`} className={'ts-cls__book ts-cls__book--' + ((i + (row as number) * 3) % 5)} x={710 + i * 10} y={y + (i % 3 === 0 ? 4 : 0)} width="8" height={52 - (i % 3 === 0 ? 4 : 0)} rx="1" />
              ));
            })}
          </g>
          {/* teacher desk + laptop */}
          <g className="ts-cls__tdesk">
            <rect className="ts-cls__laptop" x="688" y="264" width="64" height="42" rx="4" />
            <rect className="ts-cls__lscreen" x="694" y="270" width="52" height="30" rx="2" />
            <rect className="ts-cls__desktop" x="652" y="306" width="150" height="10" rx="3" />
            <path className="ts-cls__legs" d="M666 316 V386 M788 316 V386" />
          </g>
          {/* small group at the front (END-D) */}
          {group && (
            <g className="ts-cls__group">
              {[548, 574, 600].map((x, i) => (
                <g key={x}><circle cx={x} cy={340 + (i % 2) * 4} r="9" /><path d={`M${x - 12} 384 V362 Q${x - 12} 352 ${x} 352 Q${x + 12} 352 ${x + 12} 362 V384 Z`} /></g>
              ))}
            </g>
          )}
          {/* front desks and students */}
          {students.map((id) => {
            const x = STUDENT_X[id] ?? 140;
            return <g key={'d' + id} className="ts-cls__desk"><rect x={x - 58} y="345" width="116" height="10" rx="3" /><path d={`M${x - 48} 355 V398 M${x + 48} 355 V398`} /></g>;
          })}
          {people && students.map((id, i) => (
            <Student key={id} id={id} x={STUDENT_X[id] ?? 140} lit={lit.includes(id)} speaking={speaker === id} pulse={pulse.includes(id)} delay={0.4 + i * 1.3} mood={moods[id]} react={react === id} />
          ))}
          {/* Ms. Mariam */}
          {teacher && (
            <g className={'ts-cls__mariam' + (teacherWalk ? ' is-walking' : '')} data-fig="teacher" style={teacherWalk ? camStyle : undefined}>
              <path className="ts-cls__abaya" d="M600 392 L606 300 Q608 278 620 274 Q632 278 634 300 L640 392 Z" />
              <path className="ts-cls__hijab" d="M603 258 Q603 232 620 232 Q637 232 637 258 L638 282 Q620 292 602 282 Z" />
              <circle className="ts-cls__skin" cx="620" cy="256" r="11" />
              {thinking && (
                <g className="ts-cls__think">
                  <circle cx="648" cy="226" r="5" /><circle cx="664" cy="206" r="8" />
                  <ellipse cx="700" cy="172" rx="34" ry="22" />
                  <circle cx="688" cy="172" r="3" /><circle cx="700" cy="172" r="3" /><circle cx="712" cy="172" r="3" />
                </g>
              )}
            </g>
          )}
        </svg>
        {children}
      </div>
    </div>
  );
}

/** END-B close-up: the planner on the desk; a red-edged card slides in and settles. */
export function PlannerShot({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <div className={'ts-cls ' + className} role={label ? 'img' : undefined} aria-label={label}>
      <div className="ts-cls__cam">
        <svg className="ts-cls__svg" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
          <rect className="ts-cls__wall" x="0" y="0" width="800" height="400" />
          <rect className="ts-pl__table" x="0" y="150" width="800" height="250" />
          <g transform="rotate(-6 400 290)">
            <rect className="ts-pl__cover" x="244" y="190" width="320" height="196" rx="8" />
            <rect className="ts-pl__page" x="256" y="198" width="146" height="180" rx="3" />
            <rect className="ts-pl__page" x="406" y="198" width="146" height="180" rx="3" />
            <path className="ts-pl__lines" d="M270 226 H388 M270 246 H388 M270 266 H370 M270 286 H388 M420 226 H538 M420 246 H520" />
            <rect className="ts-pl__sticky ts-pl__sticky--a" x="272" y="316" width="44" height="36" rx="2" />
            <rect className="ts-pl__sticky ts-pl__sticky--b" x="326" y="320" width="44" height="34" rx="2" />
          </g>
          <g className="ts-pl__card">
            <rect className="ts-pl__cardbg" x="430" y="250" width="110" height="80" rx="4" transform="rotate(4 485 290)" />
            <path className="ts-pl__cardlines" d="M448 280 H520 M448 298 H506" transform="rotate(4 485 290)" />
            <circle className="ts-pl__pin" cx="470" cy="262" r="6" />
          </g>
          <path className="ts-pl__sleeve" d="M800 150 L640 240 Q620 258 640 268 L800 210 Z" />
          <circle className="ts-cls__skin" cx="628" cy="256" r="12" />
        </svg>
      </div>
    </div>
  );
}
