/**
 * Art manifest (data-driven; Layla's quest-art plugs in here). Each classroom
 * has a cast (teacher + five students) and optional painted layers under
 * public/quest/art/<subject>/. Missing paintings fall back to the SVG stand-in
 * (silhouette puppets on a painted-gradient classroom), never a broken image.
 */
import type { MissionId } from '../data/types';

export interface Look {
  skin: string;
  outfit: string;
  outfitShade: string;
  trousers?: string;
  long?: boolean;
  headwear: 'hijab' | 'ghutra' | 'hair-short' | 'hair-long';
  headwearColour?: string;
  hair?: string;
  lanyard?: boolean;
  prop?: 'tablet';
}

export interface Classroom {
  /** Painted plates (back wall → board → desks → foreground), each optional. */
  layers?: { back?: string; mid?: string; front?: string };
  /** Accent for this room (board glow, card edge). */
  accent: string;
  wall: string;
  floor: string;
  teacher: Look;
  students: Look[];
  /** What the board shows in the stand-in (a passage, an equation…). */
  board: 'equation' | 'motion' | 'passage' | 'map' | 'values' | 'text';
}

const skin = ['#e9b98f', '#d9a47b', '#c98d63', '#f0c7a0', '#b8784f'];
const boy = (i: number): Look => ({ skin: skin[i % 5], outfit: '#f7f5f0', outfitShade: '#e6e1d6', trousers: '#4a4a5a', headwear: 'hair-short', hair: '#2b1d16' });
const girl = (i: number, scarf = '#3c2f5e'): Look => ({ skin: skin[(i + 2) % 5], outfit: '#3e3a5c', outfitShade: '#34304e', long: true, headwear: 'hijab', headwearColour: scarf });
const ms = (outfit: string, scarf: string): Look => ({ skin: '#e2ae86', outfit, outfitShade: shade(outfit), long: true, headwear: 'hijab', headwearColour: scarf, lanyard: true, prop: 'tablet' });
const mr = (): Look => ({ skin: '#d29c74', outfit: '#fbfaf6', outfitShade: '#ebe7de', long: true, headwear: 'ghutra', headwearColour: '#ffffff', lanyard: true, prop: 'tablet' });
function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.round(v * 0.82));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, '0')).join('');
}

const cast = (a: number) => [boy(a), girl(a + 1, '#f2eefa'), boy(a + 2), girl(a + 3), boy(a + 4)];

export const ROOMS: Record<MissionId, Classroom> = {
  math: { accent: '#4b2e83', wall: '#efe9f6', floor: '#d9cbb4', teacher: ms('#4b2e83', '#2f1d55'), students: cast(0), board: 'equation' },
  science: { accent: '#008c8a', wall: '#e6f2f1', floor: '#d4c6ae', teacher: mr(), students: cast(1), board: 'motion' },
  english: { accent: '#3b6fc4', wall: '#e9f1fc', floor: '#d8c9b1', teacher: { skin: '#f0c7a0', outfit: '#3b6fc4', outfitShade: '#2f5aa0', long: true, headwear: 'hair-long', hair: '#6b4a2b', lanyard: true, prop: 'tablet' }, students: cast(2), board: 'passage' },
  arabic: { accent: '#8b3d6b', wall: '#f6ecf2', floor: '#d6c6ad', teacher: ms('#5b2a4c', '#3a1a31'), students: cast(3), board: 'passage' },
  social: { accent: '#b0702a', wall: '#f7efe3', floor: '#d3c2a6', teacher: mr(), students: cast(4), board: 'map' },
  islamic: { accent: '#2f7d4f', wall: '#eaf4ec', floor: '#d5c5aa', teacher: mr(), students: cast(0), board: 'values' },
};

export const OUTFITS: Record<string, string> = { 'outfit-classic': '', 'outfit-teal': '#008c8a', 'outfit-lilac': '#8b6cc4', 'outfit-sand': '#b08a5a' };
export const withOutfit = (l: Look, id?: string): Look => (id && OUTFITS[id] ? { ...l, outfit: OUTFITS[id], outfitShade: shade(OUTFITS[id]) } : l);
