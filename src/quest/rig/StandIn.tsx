/**
 * SVG stand-in rig: the shared skeleton (MOTION_SPEC §5.1) drawn as flat silhouettes,
 * one <g data-part> per bone with its pivot at (0,0), swaps as data-v children.
 * It exists so the rig layer and the Puppet interface can be exercised before the
 * sliced painted parts arrive (?rigs=1, the motion test). Production rigs replace it
 * through RigMap without any change to game code.
 */
import { useEffect, useRef } from 'react';
import { createPuppet, type PuppetLike } from './Puppet';
import type { Look } from '../art/manifest';

interface Props { id: string; look: Look; seated?: boolean; onReady: (id: string, p: PuppetLike | null) => void }

const at = (x: number, y: number) => `translate(${x} ${y})`;

export function StandIn({ id, look: c, seated, onReady }: Props) {
  const root = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!root.current) return;
    const p = createPuppet(root.current);
    p.idle();
    onReady(id, p);
    return () => { p.destroy(); onReady(id, null); };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const hw = c.headwear;
  const sleeve = c.outfitShade;
  const arm = (side: 'R' | 'L') => (
    <g transform={at(side === 'R' ? 12 : -12, -52)}>
      <g data-part={'upper_arm_' + side}>
        <path d="M-5 -2 C-7 12 -6 22 -5 30 L5 30 C6 22 7 12 5 -2 Z" fill={sleeve} />
        <g transform={at(0, 27)}>
          <g data-part={'forearm_' + side}>
            <path d="M-4.5 -2 L-4 22 L4 22 L4.5 -2 Z" fill={sleeve} />
            <g transform={at(0, 24)}>
              {side === 'R' ? (
                <g data-part="hand_R" data-swap="">
                  <g data-v="open"><circle r="5" fill={c.skin} /></g>
                  <g data-v="point"><circle r="4.4" fill={c.skin} /><rect x="-1.4" y="2" width="2.8" height="8" rx="1.4" fill={c.skin} /></g>
                  <g data-v="raised"><circle r="5" fill={c.skin} /><rect x="-4" y="-1" width="8" height="9" rx="3" fill={c.skin} /></g>
                  <g data-v="hold"><circle r="5" fill={c.skin} /></g>
                </g>
              ) : (
                <g data-part="hand_L" data-swap="">
                  <g data-v="relaxed"><circle r="5" fill={c.skin} /></g>
                  <g data-v="hold_item"><circle r="5" fill={c.skin} />{c.prop === 'tablet' && <rect x="-8" y="-14" width="16" height="22" rx="2" fill="#2d2440" stroke="#c9c3dc" strokeWidth="1" />}</g>
                </g>
              )}
            </g>
          </g>
        </g>
      </g>
    </g>
  );

  return (
    <g ref={root} data-rig={id} data-part="root" className="qs-rig">
      {!seated && <ellipse cx="0" cy="0" rx="24" ry="4.5" fill="rgba(36,22,63,.2)" />}
      {!seated && ['L', 'R'].map((s) => (
        <g key={s} transform={at(s === 'L' ? -7 : 7, 0)}>
          <g data-part={'foot_' + s} data-swap="">
            <g data-v="A"><ellipse cx="0" cy="-2" rx="6" ry="3" fill="#2a2238" /></g>
            <g data-v="B"><ellipse cx="2" cy="-4" rx="6" ry="3" fill="#2a2238" /></g>
          </g>
        </g>
      ))}
      <g transform={at(0, seated ? -40 : -60)}>
        <g data-part="torso">
          {arm('L')}
          {seated
            ? <path d="M-22 30 C-24 0 -21 -40 -14 -56 L14 -56 C21 -40 24 0 22 30 Z" fill={c.outfit} />
            : c.long
              ? <path d="M-20 58 C-26 10 -24 -36 -15 -56 L15 -56 C24 -36 26 10 20 58 Z" fill={c.outfit} />
              : <><rect x="-13" y="14" width="10" height="44" rx="4" fill={c.trousers} /><rect x="3" y="14" width="10" height="44" rx="4" fill={c.trousers} /><path d="M-17 18 C-21 -10 -20 -38 -14 -56 L14 -56 C20 -38 21 -10 17 18 Z" fill={c.outfit} /></>}
          {c.lanyard && <path d="M-6 -54 L0 -26 L6 -54" fill="none" stroke="#7a62b3" strokeWidth="1.6" />}
          <g transform={at(0, -56)}>
            <g data-part="head">
              <rect x="-5" y="-6" width="10" height="9" fill={c.skin} />
              {hw === 'hijab' && <path d="M-19 -14 C-21 -38 -12 -48 0 -48 C12 -48 21 -38 19 -14 C18 0 10 6 0 8 C-10 6 -18 0 -19 -14 Z" fill={c.headwearColour} />}
              {hw === 'ghutra' && <path d="M-18 -24 C-18 -42 -10 -48 0 -48 C10 -48 18 -42 18 -24 L22 8 L-22 8 Z" fill={c.headwearColour} />}
              <ellipse cx="0" cy="-21" rx="13" ry="15" fill={c.skin} />
              {hw === 'hair-short' && <path d="M-13 -24 C-14 -38 -6 -38 0 -37 C8 -38 14 -36 13 -24 C11 -30 4 -31 0 -31 C-5 -31 -11 -30 -13 -24 Z" fill={c.hair} />}
              {hw === 'hair-long' && <path d="M-14 -22 C-16 -40 -6 -39 0 -38 C8 -39 16 -38 14 -22 L15 -4 L10 -6 C12 -18 9 -29 0 -30 C-9 -29 -12 -18 -10 -6 L-15 -4 Z" fill={c.hair} />}
              {hw === 'ghutra' && <path d="M-15 -30 L15 -30" stroke="#2a2a2a" strokeWidth="3" strokeLinecap="round" />}
              <g data-part="brows" data-swap="" stroke="#3a2a22" strokeWidth="1.4" strokeLinecap="round" fill="none">
                <g data-v="neutral"><path d="M-8 -27 L-3 -28" /><path d="M3 -28 L8 -27" /></g>
                <g data-v="raised"><path d="M-8 -29.5 L-3 -30.5" /><path d="M3 -30.5 L8 -29.5" /></g>
                <g data-v="knit"><path d="M-8 -28.5 L-3 -26.5" /><path d="M3 -26.5 L8 -28.5" /></g>
              </g>
              <g data-part="eyes" data-swap="" fill="#2b1d16">
                <g data-v="open"><ellipse cx="-5" cy="-22" rx="1.6" ry="2" /><ellipse cx="5" cy="-22" rx="1.6" ry="2" /></g>
                <g data-v="half"><ellipse cx="-5" cy="-21.5" rx="1.7" ry="0.9" /><ellipse cx="5" cy="-21.5" rx="1.7" ry="0.9" /></g>
                <g data-v="closed"><rect x="-7" y="-21.6" width="4" height="1.1" rx=".5" /><rect x="3" y="-21.6" width="4" height="1.1" rx=".5" /></g>
                <g data-v="look_l"><ellipse cx="-6.4" cy="-22" rx="1.6" ry="2" /><ellipse cx="3.6" cy="-22" rx="1.6" ry="2" /></g>
                <g data-v="look_r"><ellipse cx="-3.6" cy="-22" rx="1.6" ry="2" /><ellipse cx="6.4" cy="-22" rx="1.6" ry="2" /></g>
                <g data-v="look_up"><ellipse cx="-5" cy="-23.5" rx="1.6" ry="2" /><ellipse cx="5" cy="-23.5" rx="1.6" ry="2" /></g>
              </g>
              <g data-part="mouth" data-swap="" stroke="#8a3e3a" strokeWidth="1.5" strokeLinecap="round" fill="none">
                <g data-v="rest"><path d="M-4 -13 Q0 -10.5 4 -13" /></g>
                <g data-v="AE"><ellipse cx="0" cy="-12" rx="3.2" ry="2" fill="#8a3e3a" stroke="none" /></g>
                <g data-v="O"><ellipse cx="0" cy="-12" rx="2" ry="2.4" fill="#8a3e3a" stroke="none" /></g>
                <g data-v="MBP"><path d="M-3.5 -12.5 L3.5 -12.5" /></g>
                <g data-v="FV"><path d="M-3.5 -12.5 Q0 -11 3.5 -12.5" /></g>
                <g data-v="smile"><path d="M-5 -14 Q0 -9 5 -14" /></g>
                <g data-v="hmm"><path d="M-4 -12 L4 -13.5" /></g>
              </g>
            </g>
          </g>
          {arm('R')}
        </g>
      </g>
    </g>
  );
}
