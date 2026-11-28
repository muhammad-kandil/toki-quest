import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { useSound } from '../../audio/useSound';
import { sfx } from '../../audio/sfx';
import { SKINS } from '../../data/skins';
import { adventures, adventuresAt, classLine, locations, resources, getTermPass, universeClassroom, ENABLE_CUSTOMISATION, TOKI_IN_TEACHER_GAME, USING_FIXTURE, shopItem } from '../content';
import { DECOR_SLOTS } from '../dev/shopFixture';
import type { GameSave } from '../engine/save';
import type { UState } from '../engine/universe';
import { S, fmt } from '../strings';
import { NoteIcon, asset, useToast } from '../ui';
import type { Adventure, Location, LocationKind } from '../types';
import type { Screen } from '../TeacherApp';
import { LangToggle } from './TitleScreen';
import { Portrait } from '../components/PaintedScene';
import { Icon } from '../icons';

/** Premium pins carry an icon (icons.tsx) in a light glass pill. */
/**
 * Premium pin slots in the band between the HUD and the sheet: one pin per row,
 * alternating sides, so the pills never overlap at 320 px (left/right are
 * mirrored in Arabic). y is a fraction of the band.
 */
const SLOT: Partial<Record<LocationKind, { x: number; y: number; side: 'start' | 'end' | 'mid' }>> = {
  library: { x: 3, y: 0, side: 'start' },
  staffroom: { x: 97, y: 0.12, side: 'end' },
  classroom: { x: 50, y: 0.4, side: 'mid' },
  community: { x: 3, y: 0.69, side: 'start' },
  shop: { x: 97, y: 1, side: 'end' },
};

const KIND_ICON: Record<LocationKind, string> = { classroom: 'classroom', staffroom: 'staffroom', library: 'library', community: 'community', office: 'office', yard: 'map', shop: 'store' };

declare const __TEACHER_CAMPUS_ART__: boolean;
const HAS_CAMPUS_ART = typeof __TEACHER_CAMPUS_ART__ !== 'undefined' && __TEACHER_CAMPUS_ART__;

/** First unlocked adventure not yet taught. */
export function nextAdventure(save: GameSave): Adventure | undefined {
  return adventures().find((a) => save.unlocked.includes(a.id) && !save.completed[a.id]);
}

type PinState = 'next' | 'done' | 'locked' | 'open';
function pinState(loc: Location, save: GameSave, next?: Adventure): PinState {
  if (loc.kind !== 'classroom') return 'open';
  if (next && next.location === loc.id) return 'next';
  // Missions are a network: any opened, untaught mission here makes the classroom available.
  if (adventuresAt(loc.id).some((a) => save.unlocked.includes(a.id) && !save.completed[a.id])) return 'open';
  if (adventuresAt(loc.id).some((a) => save.completed[a.id])) return 'done';
  return 'locked';
}

/** Ms. Mariam's outfit colour (shop) for her portrait ring. */
export function mariamRing(save: GameSave): string | undefined {
  const it = save.placed.mariam ? shopItem(save.placed.mariam) : undefined;
  return it?.colour;
}

/** Campus places in the universe build: the classroom (the universe), staff room, library, community, shop. */
const UNIVERSE_KINDS: LocationKind[] = ['staffroom', 'library', 'community', 'shop'];

export function CampusScreen({ save, ustate, go, onSession, onCoach, onReset }: {
  save: GameSave; ustate: UState; go: (s: Screen) => void; onSession: () => void; onCoach: () => void; onReset: () => void;
}) {
  const { tx, dir } = useLocale();
  const toast = useToast();
  const [settings, setSettings] = useState(false);
  const next = undefined as Adventure | undefined;
  const room = universeClassroom();
  const locs = locations().filter((l) => (room && l.id === room.id) || UNIVERSE_KINDS.includes(l.kind));
  const tp = getTermPass();
  const tokiItem = save.placed.toki ? shopItem(save.placed.toki) : undefined;
  const skin = SKINS.find((k) => k.id === (tokiItem?.skin ?? 'teal-classic')) ?? SKINS[0];
  const hat = save.placed['toki-hat'] ? shopItem(save.placed['toki-hat']) : undefined;
  const acc = save.placed['mariam-acc'] ? shopItem(save.placed['mariam-acc']) : undefined;
  const decor = DECOR_SLOTS.map((slot) => (save.placed[slot] ? shopItem(save.placed[slot]) : undefined)).filter(Boolean);
  const firstClass = locs.find((l) => l.kind === 'classroom');
  // The next place pulses once per visit, not continuously (BACKLOG E1-4).
  const [pulse, setPulse] = useState(true);
  useEffect(() => { const id = window.setTimeout(() => setPulse(false), 4800); return () => window.clearTimeout(id); }, []);
  // Notes chip: one bump when the balance grows.
  const prevNotes = useRef(save.notes);
  const [gain, setGain] = useState(false);
  useEffect(() => {
    if (save.notes > prevNotes.current) { setGain(true); const id = window.setTimeout(() => setGain(false), 450); prevNotes.current = save.notes; return () => window.clearTimeout(id); }
    prevNotes.current = save.notes;
  }, [save.notes]);

  const open = (loc: Location) => {
    sfx.play('tap');
    switch (loc.kind) {
      case 'classroom': onSession(); return;
      case 'staffroom': go('staffroom'); return;
      case 'library': go('library'); return;
      case 'community': go('community'); return;
      case 'shop': go('shop'); return;
      default: toast(tx(S.yardMoment)); return;
    }
  };

  const ring = mariamRing(save);

  const classTxt = tx(classLine() ?? S.gradeSeven);
  const library = locs.find((l) => l.kind === 'library');
  const shop = locs.find((l) => l.kind === 'shop');
  return (
    <main className="ts-campus ps-campus">
      <div className="ts-map">
        <div className="ts-map__frame">
          {/* painted campus: the commissioned plate when it lands, the painted stand-in until then (no Toki) */}
          <img className="ts-map__art" src={asset(HAS_CAMPUS_ART ? 'art/campus.jpg' : 'art/map/background.jpg')} alt="" />
          <div className="ps-campus__dusk" aria-hidden="true" />
          {!HAS_CAMPUS_ART && <span className="ps__standin ps-campus__standin" aria-hidden="true">stand-in art</span>}
          <div className="ps-pins">
            {locs.map((l) => {
              const st: PinState = l.kind === 'classroom' ? 'next' : pinState(l, save, next);
              const slot = SLOT[l.kind];
              const rtl = dir === 'rtl';
              const x = slot ? (rtl ? 100 - slot.x : slot.x) : l.x;
              const edge = slot ? (slot.side === 'mid' ? '' : (slot.side === 'start') !== rtl ? ' ps-pin--left' : ' ps-pin--right') : '';
              const cls = 't-pin ps-pin' + (st === 'next' ? ' t-pin--next' : st === 'done' ? ' t-pin--done' : st === 'locked' ? ' t-pin--locked' : '')
                + (st === 'next' && !pulse ? ' ts-pin--still' : '') + edge;
              return (
                <button key={l.id} type="button" className={cls} data-loc={l.id} data-state={st}
                  style={{ left: x + '%', top: (slot ? slot.y * 100 : l.y) + '%' }} onClick={() => open(l)} aria-disabled={st === 'locked' || undefined}
                  aria-label={tx(l.name) + (st === 'locked' ? `, ${tx(S.locked)}` : st === 'next' ? `, ${tx(S.nextLesson)}` : st === 'done' ? `, ${tx(S.done)}` : '')}>
                  <span className="ps-pin__pill">
                    <span className="t-pin__head ps-pin__ic" aria-hidden="true"><Icon name={KIND_ICON[l.kind]} size={18} /></span>
                    <span className="t-pin__label">{tx(l.name)}</span>
                    {l.kind === 'staffroom' && <span className="ps-pin__n t-num">{save.toolkit.length}/{resources().length}</span>}
                    {st === 'next' && <span className="t-pin__flag">{ustate.inSession ? tx(S.resumeFlag) : tx(S.nextShort)}</span>}
                  </span>
                  <i className="ps-pin__stem" aria-hidden="true" />
                </button>
              );
            })}
            {firstClass && decor.length > 0 && (
              <div className="ts-map__decor" style={{ left: firstClass.x + '%', top: firstClass.y + '%' }} aria-hidden="true">
                {decor.map((d) => <span key={d!.id}>{d!.icon}</span>)}
              </div>
            )}
          </div>
          {TOKI_IN_TEACHER_GAME && (
            <div className="ts-map__toki">
              <img src={skin.image} alt={tx(skin.label)} />
              {hat && <span className="ts-map__hat" aria-hidden="true">{hat.icon}</span>}
            </div>
          )}
        </div>

        {/* HUD top: Ms. Mariam's glass card, the Term Pass ring, settings */}
        <div className="ts-hud-top ps-campus__top">
          <div className="ts-teacher ps-campus__me glass">
            <span className="ps-campus__face" style={ring ? { borderColor: ring } : undefined}>
              <Portrait id="teacher" size={44} />{acc && <i className="ts-portrait__acc">{acc.icon}</i>}
            </span>
            <span className="ts-teacher__txt">
              <strong className="ts-teacher__name">{save.playerName || tx(S.teacherName)}</strong>
              <span className="ts-teacher__meta">{classTxt}</span>
            </span>
          </div>
          {ENABLE_CUSTOMISATION && (
            <button type="button" className="ts-pass-btn ps-round glass" aria-label={tx(S.termPass)} onClick={() => { sfx.play('tap'); go('pass'); }}
              style={{ backgroundImage: `conic-gradient(var(--p-amber) ${Math.round((360 * save.pass.stage) / Math.max(1, tp.stages.length))}deg, rgba(255,255,255,0.16) 0)` }}>
              <span className="ps-round__in"><Icon name="pass" size={20} /><small className="t-num">{save.pass.stage}/{tp.stages.length}</small></span>
              <span className="ps-round__cap" aria-hidden="true">{tx(S.passShort)}</span>
            </button>
          )}
          <button type="button" className="ts-settings-btn ps-round glass" aria-label={tx(S.settings)} onClick={() => { sfx.play('tap'); setSettings(true); }}>
            <span className="ps-round__in"><Icon name="settings" size={20} /></span>
          </button>
        </div>

        {/* bottom sheet: the next lesson, one primary, three quiet places */}
        <div className="ts-hud-bottom ps-sheet">
          <div className="ps-sheet__head">
            <Portrait id="sara" size={60} className="ps-sheet__art" />
            <span className="ps-sheet__txt">
              <span className="ps-sheet__eyebrow">{ustate.inSession ? tx(S.resumeFlag) : tx(S.nextLesson)} · <span className="ts-clock__day">{fmt(tx(S.sessionN), { n: ustate.session })}</span></span>
              <strong className="ps-sheet__title">{tx(S.universeName)}</strong>
              <span className="ps-sheet__meta">{classTxt} · {ustate.inSession ? tx(S.stageShort[ustate.phase]) : (ustate.history.length === 1 ? tx(S.sessionsDoneOne) : fmt(tx(S.sessionsDone), { n: ustate.history.length }))}</span>
            </span>
          </div>
          <button type="button" className="t-btn t-btn--block ps-sheet__enter" onClick={() => { sfx.play('tap'); onSession(); }}>
            {ustate.inSession ? tx(S.resume) : fmt(tx(S.enterClass), { c: room ? tx(room.name) : tx(S.classroomPin) })}<Icon name="next" size={18} />
          </button>
          <div className="ps-sheet__row">
            <button type="button" className="ts-toolkit-btn ps-sheet__btn" aria-label={fmt(tx(S.toolkitOf), { n: save.toolkit.length, total: resources().length })} onClick={() => { sfx.play('tap'); go('staffroom'); }}>
              <Icon name="toolkit" size={18} /><span className="ts-toolkit__long">{tx(S.toolkit)} </span><span className="ts-toolkit__short t-num">{save.toolkit.length}/{resources().length}</span>
            </button>
            {library && <button type="button" className="ps-sheet__btn" data-go="library" onClick={() => open(library)}><Icon name="notebook" size={18} /><span>{tx(library.name)}</span></button>}
            {shop && (
              <button type="button" className={'ps-sheet__btn' + (ENABLE_CUSTOMISATION ? ' ts-notes' : '')} data-go="shop" onClick={() => open(shop)}
                aria-label={tx(shop.name) + (ENABLE_CUSTOMISATION ? ', ' + fmt(tx(S.notesAria), { n: save.notes }) : '')}>
                <Icon name="store" size={18} /><span>{tx(S.storeShort)}</span>
                {ENABLE_CUSTOMISATION && <span className={'ps-sheet__notes t-num' + (gain ? ' t-notes-chip--gain' : '')} aria-hidden="true"><NoteIcon />{save.notes}</span>}
              </button>
            )}
          </div>
        </div>
      </div>

      {settings && <Settings onClose={() => setSettings(false)} onCoach={onCoach} onReset={onReset} onA11y={() => { setSettings(false); go('a11y'); }} />}
    </main>
  );
}

function Settings({ onClose, onCoach, onReset, onA11y }: { onClose: () => void; onCoach: () => void; onReset: () => void; onA11y: () => void }) {
  const { tx } = useLocale();
  const { on, toggle } = useSound();
  const [armed, setArmed] = useState(false);
  return (
    <div className="ts-modal" role="dialog" aria-modal="true" aria-label={tx(S.settings)}>
      <div className="ts-modal__scrim" onClick={onClose} />
      <div className="t-sheet ts-modal__sheet">
        <div className="t-sheet__grip" />
        <div className="t-stack--3">
          <h2>{tx(S.settings)}</h2>
          <div className="ts-row ts-row--between"><span>{tx(S.language)}</span><LangToggle /></div>
          <div className="ts-row ts-row--between">
            <span>{tx(S.sound)}</span>
            <button type="button" className="t-btn t-btn--ghost" aria-pressed={on} onClick={toggle}>{on ? tx(S.on) : tx(S.off)}</button>
          </div>
          <button type="button" className="t-btn t-btn--ghost t-btn--block ts-open-a11y" onClick={onA11y}>{tx(S.a11yTitle)}</button>
          <button type="button" className="t-btn t-btn--ghost t-btn--block" onClick={onCoach}>{tx(S.switchToCoach)}</button>
          <button type="button" className={'t-btn t-btn--ghost t-btn--block' + (armed ? ' ts-danger' : '')}
            onClick={() => { if (armed) onReset(); else { setArmed(true); window.setTimeout(() => setArmed(false), 4000); } }}>
            {armed ? tx(S.resetConfirm) : tx(S.resetProgress)}
          </button>
          <div className="t-card t-card--inset ts-about">
            <h3 className="ts-h-md">{tx(S.about)}</h3>
            <p className="ts-hint">{tx(S.contentPending)}</p>
            {USING_FIXTURE && <span className="t-chip t-chip--placeholder">{tx(S.verifyNote)}</span>}
          </div>
          <button type="button" className="t-btn t-btn--block" onClick={onClose}>{tx(S.close)}</button>
        </div>
      </div>
    </div>
  );
}
