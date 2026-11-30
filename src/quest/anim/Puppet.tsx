/**
 * Character puppet layer: a layered SVG stand-in (head, eyes, brows, mouth, body,
 * shoulder/elbow arms) rigged with GSAP. Layla's painted parts plug in through the
 * art manifest (`parts`): each part can be an image at public/quest/art/… and the
 * same rig drives it. Rig hooks: walkIn, point, headTurn, blink/breathe (idle),
 * handRaise, nod, confused, brighten. Reduced motion: actions jump to their end pose.
 */
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { gsap } from 'gsap';
import { isReduced, T } from './motion';
import type { Look } from '../art/manifest';

export type Action = 'walkIn' | 'point' | 'headTurn' | 'handRaise' | 'nod' | 'confused' | 'brighten' | 'rest' | 'think';
export interface Rig { play: (a: Action) => gsap.core.Timeline | null; el: () => SVGGElement | null }

interface Props { look: Look; seated?: boolean; flip?: boolean; ref?: Ref<Rig>; id: string; scale?: number }

export function Puppet({ look, seated, flip, ref, id, scale = 1 }: Props) {
  const root = useRef<SVGGElement>(null);
  const q = (sel: string) => root.current?.querySelector(sel) ?? null;
  const idle = useRef<gsap.core.Timeline | null>(null);

  // idle: breathe + blink (off when motion is reduced)
  useEffect(() => {
    if (!root.current || isReduced()) return;
    const tl = gsap.timeline({ repeat: -1, delay: Math.random() * 1.5 });
    tl.to(q('.pp-torso'), { scaleY: 1.018, transformOrigin: '50% 100%', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0)
      .to(q('.pp-eyes'), { scaleY: 0.1, transformOrigin: '50% 50%', duration: 0.08, yoyo: true, repeat: 1 }, 2.2 + Math.random());
    idle.current = tl;
    return () => { tl.kill(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useImperativeHandle(ref, () => ({
    el: () => root.current,
    play: (a: Action) => {
      if (!root.current) return null;
      const head = q('.pp-head'), armF = q('.pp-arm-f'), foreF = q('.pp-fore-f'), armB = q('.pp-arm-b'), brows = q('.pp-brows'), mouth = q('.pp-mouth'), mark = q('.pp-mark'), body = root.current;
      const d = isReduced() ? 0.001 : 1;
      const tl = gsap.timeline();
      const sh = { transformOrigin: '50% 8%' };
      switch (a) {
        case 'walkIn':
          tl.fromTo(body, { x: flip ? 140 : -140, opacity: 0 }, { x: 0, opacity: 1, duration: T.walk * d, ease: 'power1.out' })
            .to(body, { y: -3, duration: 0.2 * d, yoyo: true, repeat: isReduced() ? 0 : 7, ease: 'sine.inOut' }, 0);
          break;
        case 'point':
          tl.to(armF, { rotation: -115, ...sh, duration: T.gesture * d, ease: 'back.out(1.6)' })
            .to(foreF, { rotation: 20, transformOrigin: '50% 0%', duration: T.gesture * d }, '<')
            .to(head, { rotation: -6, transformOrigin: '50% 90%', duration: T.gesture * d }, '<');
          break;
        case 'headTurn':
          tl.to(head, { rotation: 10, transformOrigin: '50% 90%', duration: 0.35 * d }).to(head, { rotation: -6, duration: 0.5 * d }).to(head, { rotation: 0, duration: 0.35 * d });
          break;
        case 'handRaise':
          tl.to(armF, { rotation: -165, ...sh, duration: 0.5 * d, ease: 'back.out(2)' }).to(foreF, { rotation: -10, transformOrigin: '50% 0%', duration: 0.3 * d }, '<');
          break;
        case 'nod':
          tl.to(head, { rotation: 0, y: 3, transformOrigin: '50% 90%', duration: 0.18 * d, yoyo: true, repeat: 3 })
            .to(mouth, { scaleY: 1.6, transformOrigin: '50% 50%', duration: 0.3 * d }, 0);
          break;
        case 'brighten':
          tl.to(head, { rotation: 0, y: -2, transformOrigin: '50% 90%', duration: 0.4 * d })
            .to(mouth, { scaleY: 1.7, transformOrigin: '50% 50%', duration: 0.3 * d }, '<')
            .to(brows, { y: -1.5, duration: 0.3 * d }, '<')
            .to(armF, { rotation: 0, duration: 0.4 * d }, '<');
          break;
        case 'confused':
          tl.to(head, { rotation: 12, transformOrigin: '50% 90%', duration: 0.4 * d, ease: 'back.out(2)' })
            .to(brows, { rotation: -10, y: -1, transformOrigin: '50% 50%', duration: 0.3 * d }, '<')
            .to(mouth, { scaleY: 0.4, scaleX: 0.8, transformOrigin: '50% 50%', duration: 0.3 * d }, '<')
            .to([armF, armB], { y: -4, duration: 0.25 * d, yoyo: true, repeat: 1 }, '<')
            .fromTo(mark, { opacity: 0, y: 6, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, transformOrigin: '50% 100%', duration: 0.4 * d, ease: 'back.out(2)' }, '<0.1');
          break;
        case 'think':
          tl.to(head, { rotation: -8, transformOrigin: '50% 90%', duration: 0.5 * d }).to(armB, { rotation: -60, ...sh, duration: 0.5 * d }, '<');
          break;
        case 'rest':
          tl.to([head, armF, foreF, armB, brows, mouth], { rotation: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.45 * d }).to(mark, { opacity: 0, duration: 0.2 * d }, '<');
          break;
      }
      return tl;
    },
  }), [flip]); // eslint-disable-line react-hooks/exhaustive-deps

  const c = look;
  const hw = c.headwear;
  return (
    <g ref={root} className={'pp pp--' + id} data-puppet={id} transform={`scale(${scale * (flip ? -1 : 1)} ${scale})`}>
      {!seated && <ellipse className="pp-shadow" cx="0" cy="0" rx="26" ry="5" fill="rgba(40,20,60,0.18)" />}
      <g className="pp-torso" transform={seated ? 'translate(0 -10)' : 'translate(0 0)'}>
        {/* back arm */}
        <g className="pp-arm-b" transform="translate(12 -112)">
          <path d="M-5 0 C-7 18 -6 34 -4 50 L5 50 C6 34 7 18 5 0 Z" fill={c.outfitShade} />
          <circle cx="0" cy="52" r="5" fill={c.skin} />
        </g>
        {/* body */}
        {seated
          ? <path d="M-24 -10 C-26 -60 -22 -100 -14 -114 L14 -114 C22 -100 26 -60 24 -10 Z" fill={c.outfit} />
          : <path d={c.long ? 'M-20 0 C-26 -50 -24 -96 -15 -116 L15 -116 C24 -96 26 -50 20 0 Z' : 'M-17 -42 C-21 -70 -20 -98 -14 -116 L14 -116 C20 -98 21 -70 17 -42 Z'} fill={c.outfit} />}
        {!seated && !c.long && <g className="pp-legs"><rect x="-13" y="-44" width="10" height="44" rx="4" fill={c.trousers} /><rect x="3" y="-44" width="10" height="44" rx="4" fill={c.trousers} /></g>}
        {c.lanyard && <path d="M-6 -114 L0 -86 L6 -114" fill="none" stroke="#7a62b3" strokeWidth="1.6" />}
        {/* head */}
        <g className="pp-head" transform="translate(0 -134)">
          <rect x="-5" y="12" width="10" height="10" fill={c.skin} />
          {hw === 'hijab' && <path d="M-19 4 C-21 -20 -12 -30 0 -30 C12 -30 21 -20 19 4 C18 18 10 24 0 26 C-10 24 -18 18 -19 4 Z" fill={c.headwearColour} />}
          {hw === 'ghutra' && <path d="M-18 -6 C-18 -24 -10 -30 0 -30 C10 -30 18 -24 18 -6 L22 26 L-22 26 Z" fill={c.headwearColour} />}
          <ellipse cx="0" cy="-3" rx="13" ry="15" fill={c.skin} />
          {hw === 'hair-short' && <path d="M-13 -6 C-14 -20 -6 -20 0 -19 C8 -20 14 -18 13 -6 C11 -12 4 -13 0 -13 C-5 -13 -11 -12 -13 -6 Z" fill={c.hair} />}
          {hw === 'hair-long' && <path d="M-14 -4 C-16 -22 -6 -21 0 -20 C8 -21 16 -20 14 -4 L15 14 L10 12 C12 0 9 -11 0 -12 C-9 -11 -12 0 -10 12 L-15 14 Z" fill={c.hair} />}
          {hw === 'ghutra' && <path d="M-15 -12 L15 -12" stroke="#2a2a2a" strokeWidth="3" strokeLinecap="round" />}
          <g className="pp-brows"><path d="M-8 -9 L-3 -10" stroke="#3a2a22" strokeWidth="1.4" strokeLinecap="round" /><path d="M3 -10 L8 -9" stroke="#3a2a22" strokeWidth="1.4" strokeLinecap="round" /></g>
          <g className="pp-eyes"><ellipse cx="-5" cy="-4" rx="1.6" ry="2" fill="#2b1d16" /><ellipse cx="5" cy="-4" rx="1.6" ry="2" fill="#2b1d16" /></g>
          <path className="pp-mouth" d="M-4 5 Q0 8 4 5" fill="none" stroke="#8a3e3a" strokeWidth="1.5" strokeLinecap="round" />
          <text className="pp-mark" x="16" y="-22" fontSize="18" fontWeight="700" fill="#f5a623" opacity="0">?</text>
        </g>
        {/* front arm (shoulder → elbow → hand) */}
        <g className="pp-arm-f" transform="translate(-12 -112)">
          <path d="M-5 0 C-7 14 -6 24 -5 30 L5 30 C6 24 7 14 5 0 Z" fill={c.outfitShade} />
          <g className="pp-fore-f" transform="translate(0 28)">
            <path d="M-4.5 0 L-4 22 L4 22 L4.5 0 Z" fill={c.outfitShade} />
            <circle cx="0" cy="25" r="5" fill={c.skin} />
          </g>
        </g>
        {c.prop === 'tablet' && <rect className="pp-prop" x="6" y="-74" width="16" height="22" rx="2" fill="#2d2440" stroke="#c9c3dc" strokeWidth="1" />}
      </g>
    </g>
  );
}
