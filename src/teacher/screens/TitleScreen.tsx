/**
 * Start screen, matching Alef's prototype (docs/design/storyboards/prototype-start):
 * header with Menu and the language toggle, the classroom scene (2:1), the
 * pitch, Continue / Start a new lesson, a collapsible QA seed, the
 * across-sessions line, the prototype note, and the Alef toolkit grid.
 */
import { useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { S, fmt } from '../strings';
import { sfx } from '../../audio/sfx';
import { resources } from '../content';
import { PaintedScene } from '../components/PaintedScene';
import { classLine } from '../content';
import type { GameSave } from '../engine/save';
import type { UState } from '../engine/universe';
import type { AlefResource, Universe } from '../types';

/** QA tooling (the seed field) only with ?qa=1 or a ?seed in the URL (QA m7). */
const QA = (() => { try { return /[?&](qa=1|seed=)/.test(window.location.search); } catch { return false; } })();

export function LangToggle() {
  const { lang, setLang } = useLocale();
  return (
    <div className="ts-lang" role="group" aria-label="Language / اللغة">
      <button type="button" className={'ts-lang__btn' + (lang === 'en' ? ' is-on' : '')} aria-pressed={lang === 'en'} onClick={() => { sfx.play('tap'); setLang('en'); }}>EN</button>
      <button type="button" className={'ts-lang__btn' + (lang === 'ar' ? ' is-on' : '')} aria-pressed={lang === 'ar'} onClick={() => { sfx.play('tap'); setLang('ar'); }} lang="ar">ع</button>
    </div>
  );
}

/** A rosette: the tool's glyph when found, "?" while locked. */
function Rosette({ found, glyph }: { found: boolean; glyph: string }) {
  return (
    <svg className={'ts-rosette' + (found ? ' is-found' : '')} viewBox="0 0 48 56" aria-hidden="true" focusable="false">
      <path className="ts-rosette__ribbon" d="M14 30 L8 54 L17 48 L22 55 L24 32 Z M34 30 L40 54 L31 48 L26 55 L24 32 Z" />
      <circle className="ts-rosette__outer" cx="24" cy="22" r="19" />
      <circle className="ts-rosette__inner" cx="24" cy="22" r="13" />
      <text className="ts-rosette__glyph" x="24" y="27" textAnchor="middle">{found ? glyph : '?'}</text>
    </svg>
  );
}

export function ToolkitPanel({ found }: { found: string[] }) {
  const { tx } = useLocale();
  const all: AlefResource[] = resources();
  const k = all.filter((r) => found.includes(r.id)).length;
  return (
    <section className="t-card ts-kit" aria-label={fmt(tx(S.alefToolkit), { k, n: all.length })}>
      <h2 className="ts-kit__h">{fmt(tx(S.alefToolkit), { k, n: all.length })}</h2>
      <ul className="ts-kit__grid">
        {all.map((r) => {
          const on = found.includes(r.id);
          return (
            <li key={r.id} className={'ts-kit__item' + (on ? ' is-found' : '')} data-tool={r.id} data-found={on ? '1' : '0'}>
              <Rosette found={on} glyph={r.icon} />
              <span className="ts-kit__label">{on ? tx(r.title) : tx(S.locked)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface Props {
  save: GameSave;
  ustate: UState;
  universe: Universe;
  seed?: number;
  onContinue: () => void;
  onNew: () => void;
  onMenu: () => void;
  onSeed: (n: number) => void;
  onCoach: () => void;
}

export function TitleScreen({ save, ustate, universe: U, seed, onContinue, onNew, onMenu, onSeed, onCoach }: Props) {
  const { tx, lang, setLang } = useLocale();
  const [seedText, setSeedText] = useState(seed !== undefined ? String(seed) : '');
  const found = Array.from(new Set([...ustate.tools, ...save.toolkit]));
  const total = resources().length;
  const k = resources().filter((r) => found.includes(r.id)).length;
  const last = ustate.history[ustate.history.length - 1];
  const lastEnding = last ? U.endings.find((e) => e.id === last.ending) : undefined;
  // the title's last word is the amber italic one (mock 01): "Every Classroom Has a *Story*"
  const title = tx(S.universeName);
  const cut = title.lastIndexOf(' ');
  const cls = classLine();
  return (
    <main className="ts-start ps-start">
      {/* R2-01: one min-height:100vh column (art, bar, copy, both buttons bottom-anchored); the QA seed,
          the across line, the note and the coach link sit in a footer below the fold */}
      <div className="ps-start__fold">
      <div className="ps-start__art" aria-hidden="true"><PaintedScene label={title} /></div>
      <header className="ts-start__bar">
        <span className="ps-start__brand">{tx(S.brandLine)}</span>
        <div className="ts-start__nav">
          <button type="button" className="ts-start__pill ts-start__menu glass" onClick={() => { sfx.play('tap'); onMenu(); }}>{tx(S.menu)}</button>
          <button type="button" className="ts-start__pill ts-start__lang glass" lang={lang === 'en' ? 'ar' : 'en'}
            onClick={() => { sfx.play('tap'); setLang(lang === 'en' ? 'ar' : 'en'); }}>{tx(S.otherLang)}</button>
        </div>
      </header>
      <div className="ts-start__body ps-start__body">
        <p className="ps-start__eyebrow">{cls ? tx(cls) + ' · ' : ''}{tx(S.teachingStory)}</p>
        <h1 className="ts-start__name ps-start__title">{cut > 0 ? <>{title.slice(0, cut)} <em>{title.slice(cut + 1)}</em></> : title}</h1>
        <p className="ps-start__tag">{tx(S.startBody)}</p>
        <p className="ts-start__rule ps-start__rule">{tx(S.startRule)}</p>
        <div className="ts-start__actions ps-start__actions">
          <button type="button" className="ts-title__start ts-start__continue ps-btn-paper" onClick={() => { sfx.play('tap'); onContinue(); }}>
            <span className="ps-btn-paper__label">{tx(S.continueWhere)}</span>
            <span className="ps-btn-paper__meta">{fmt(tx(S.sessionN), { n: ustate.session })}{cls ? ' · ' + tx(cls) : ''}</span>
          </button>
          <button type="button" className="ts-start__new ps-btn-glass glass" onClick={() => { sfx.play('tap'); onNew(); }}>{tx(S.startNewLesson)}</button>
        </div>
      </div>
      </div>
      <footer className="ps-start__foot">
        {QA && <details className="ts-start__seed">
          <summary>{tx(S.seedQa)}</summary>
          <div className="ts-row ts-start__seedrow">
            <input className="ts-start__seedin" type="number" inputMode="numeric" min="0" value={seedText} onChange={(e) => setSeedText(e.target.value)} aria-label={tx(S.seedQa)} />
            <button type="button" className="t-btn t-btn--ghost ts-start__seedgo" disabled={!/^\d+$/.test(seedText)} onClick={() => onSeed(Number(seedText) >>> 0)}>{tx(S.seedApply)}</button>
          </div>
          {seed !== undefined && <p className="ts-hint">{fmt(tx(S.seedNow), { n: seed })}</p>}
        </details>}
        <p className="ts-start__across" data-xp={ustate.xp}>{fmt(tx(S.acrossSessions), { xp: ustate.xp, k, n: total, e: lastEnding ? tx(lastEnding.title) : '—' })}</p>
        <p className="ts-start__note">{tx(S.prototypeNote)}</p>
        <button type="button" className="ts-link ts-title__coach" onClick={onCoach}>{tx(S.coachMode)}<small>{tx(S.coachModeHint)}</small></button>
      </footer>
    </main>
  );
}
