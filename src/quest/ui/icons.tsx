/**
 * Quest icons: the premium "Ink & Lamplight" set (src/teacher/icons.tsx) plus the
 * quest glyphs from Layla's mocks (gold star, up/down, the four interaction kinds,
 * the Islamic star). Same 24 px grid and stroke; directional icons mirror in RTL.
 */
import type { CSSProperties } from 'react';
import { ICONS } from '../../teacher/icons';

const Q: Record<string, string> = {
  star8: '<path d="M12 3l2.6 3.3 4.1-.6-.6 4.1L21 12l-3.3 2.6.6 4.1-4.1-.6L12 21l-2.6-3.3-4.1.6.6-4.1L3 12l3.3-2.6-.6-4.1 4.1.6z"/><circle class="a" cx="12" cy="12" r="2.3"/>',
  gstar: '<path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" style="fill:#e9b949;stroke:#fff3cf;stroke-width:1"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  mcq: '<rect x="4" y="4" width="16" height="4.5" rx="1.5"/><rect x="4" y="10" width="16" height="4.5" rx="1.5"/><rect x="4" y="16" width="16" height="4" rx="1.5"/><circle class="a" cx="7" cy="12.2" r="1.1"/>',
  order: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5l1-1v4M3.6 11h2.2l-2 2.6h2.1M3.6 17h2.2l-1 1.2a1 1 0 1 1-1.2 1.6"/>',
  dropdown: '<rect x="3" y="7" width="18" height="10" rx="3"/><path d="M14.5 11l2 2 2-2" style="stroke:var(--i-accent)"/><path d="M6.5 12h5"/>',
  match: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6c6 0 4 12 10 12M7 18c6 0 4-12 10-12" style="stroke:var(--i-accent)"/>',
};
const FLIP = new Set(['back', 'next', 'skip']);

export function QIcon({ name, size = 22, className = '', style, label }: { name: string; size?: number; className?: string; style?: CSSProperties; label?: string }) {
  const body = Q[name] ?? ICONS[name];
  if (!body) return null;
  return (
    <svg className={'qi' + (FLIP.has(name) ? ' qi--flip' : '') + (className ? ' ' + className : '')} width={size} height={size} viewBox="0 0 24 24"
      aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label} focusable="false" style={style}
      dangerouslySetInnerHTML={{ __html: body }} />
  );
}
