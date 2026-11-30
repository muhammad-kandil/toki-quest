/** Notebook of runs, staff shop (thank-you notes only), the free Term Pass, settings. */
import { useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import { mission } from '../content';
import { PASS_REWARDS, SHOP, type QuestSave } from '../engine/save';
import { S, fmt } from '../strings';
import { haptic } from '../../teacher/haptics';
import { QIcon } from '../ui/icons';

function Sub({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  const { tx } = useLocale();
  return (
    <header className="qs-sub">
      <button type="button" className="qs-iconbtn qs-iconbtn--paper qs-back" aria-label={tx(S.back)} onClick={onBack}><QIcon name="back" /></button>
      <h1 className="qs-sub__title">{title}</h1>
      {right}
    </header>
  );
}

export function Notebook({ save, onBack }: { save: QuestSave; onBack: () => void }) {
  const { tx, lang } = useLocale();
  return (
    <main className="qs-meta qs-notebook">
      <Sub title={tx(S.notebook)} onBack={onBack} />
      {!save.notebook.length && <p className="qs-empty">{tx(S.notebookEmpty)}</p>}
      <ol className="qs-runs">
        {save.notebook.map((r, k) => {
          const m = mission(r.mission);
          return (
            <li key={k} className="qs-run" data-run={r.mission}>
              <span className="qs-run__head"><b>{m ? tx(m.title) : r.mission}</b><small>{tx(S.subject[r.mission])}{r.at ? ' · ' + new Date(r.at).toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-GB') : ''}</small></span>
              <span className="qs-run__stats"><b className="t-num"><bdi>{r.xp}</bdi></b> {tx(S.xp)} · {tx(r.title === 'purposeful' ? S.purposeful : S.developing)}</span>
              <span className="qs-run__dots">{r.results.map((x, i) => <i key={i} className={x.correct ? 'is-good' : x.recovered ? 'is-rec' : 'is-less'} />)}</span>
              {r.branch && m && <small className="qs-run__branch">{tx(S.event)}: {tx(m.branches.find((b) => b.id === r.branch!.id)?.text ?? { en: '', ar: '' })}</small>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}

export function Shop({ save, onBack, onBuy, onEquip }: { save: QuestSave; onBack: () => void; onBuy: (id: string) => void; onEquip: (id: string) => void }) {
  const { tx } = useLocale();
  const groups: [string, typeof SHOP][] = [
    [tx(S.outfit), SHOP.filter((x) => x.kind === 'outfit')],
    [tx(S.decor), SHOP.filter((x) => x.kind === 'decor')],
    [tx(S.powerups), SHOP.filter((x) => x.kind === 'powerup')],
  ];
  return (
    <main className="qs-meta qs-shop">
      <Sub title={tx(S.shop)} onBack={onBack} right={<span className="qs-notes t-num" aria-label={tx(S.notes)}>✉ {save.notes}</span>} />
      <p className="qs-lede">{tx(S.shopNote)}</p>
      {groups.map(([title, items]) => (
        <section key={title} className="qs-shelf">
          <h2 className="qs-h3">{title}</h2>
          <ul className="qs-items">
            {items.map((it) => {
              const owned = it.price === 0 || save.owned.includes(it.id);
              const inUse = (it.kind === 'outfit' && (save.equipped.outfit ?? 'outfit-classic') === it.id) || (it.kind === 'decor' && save.equipped.decor === it.id);
              return (
                <li key={it.id} className="qs-item" data-item={it.id}>
                  <span className="qs-item__swatch" style={{ background: it.colour ?? (it.kind === 'decor' ? '#2f7d4f' : '#f5a623') }} aria-hidden="true" />
                  <span className="qs-item__txt"><b>{tx(S.item[it.id])}</b>{S.itemHow[it.id] && <small>{tx(S.itemHow[it.id])}</small>}{it.kind === 'powerup' && <small>{fmt(tx(S.have), { n: save.powerups[it.id] ?? 0 })}</small>}</span>
                  {it.kind === 'powerup' || !owned
                    ? <button type="button" className="qs-btn qs-btn--ghost qs-buy" disabled={save.notes < it.price} onClick={() => { haptic.decide(); onBuy(it.id); }}>{fmt(tx(S.buy), { n: it.price })}</button>
                    : inUse ? <span className="qs-chip">{tx(S.inUse)}</span>
                      : <button type="button" className="qs-btn qs-btn--ghost qs-equip" onClick={() => { haptic.tap(); onEquip(it.id); }}>{tx(S.wear)}</button>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

export function Pass({ save, onBack, onClaim }: { save: QuestSave; onBack: () => void; onClaim: (n: number) => void }) {
  const { tx } = useLocale();
  return (
    <main className="qs-meta qs-pass">
      <Sub title={tx(S.termPass)} onBack={onBack} right={<span className="qs-notes t-num">{save.pass.stage}/12</span>} />
      <p className="qs-lede">{tx(S.passIntro)}</p>
      <ol className="qs-track">
        {PASS_REWARDS.map((r) => {
          const reached = save.pass.stage >= r.stage;
          const claimed = save.pass.claimed.includes(r.stage);
          return (
            <li key={r.stage} className={'qs-stage-row' + (reached ? ' is-reached' : '')} data-stage={r.stage}>
              <span className="qs-stage-row__n t-num">{r.stage}</span>
              <span className="qs-stage-row__txt">{r.item ? tx(S.item[r.item]) : fmt(tx(S.notesEarned), { n: r.notes ?? 0 })}</span>
              {reached && !claimed && <button type="button" className="qs-btn qs-btn--primary qs-claim" onClick={() => { haptic.success(); onClaim(r.stage); }}>{tx(S.claim)}</button>}
              {claimed && <span className="qs-chip">{tx(S.claimed)}</span>}
            </li>
          );
        })}
      </ol>
    </main>
  );
}

export function Settings({ save, onBack, onLang, onMotion, onReset }: { save: QuestSave; onBack: () => void; onLang: () => void; onMotion: () => void; onReset: () => void }) {
  const { tx } = useLocale();
  const [armed, setArmed] = useState(false);
  return (
    <main className="qs-meta qs-settings-screen">
      <Sub title={tx(S.settings)} onBack={onBack} />
      <div className="qs-setrow"><span>{tx(S.language)}</span><button type="button" className="qs-btn qs-btn--ghost qs-lang2" onClick={onLang}>{tx(S.otherLang)}</button></div>
      <div className="qs-setrow"><span>{tx(S.reducedMotion)}</span><button type="button" className="qs-btn qs-btn--ghost qs-motion" aria-pressed={!!save.settings.reducedMotion} onClick={onMotion}>{save.settings.reducedMotion ? tx(S.on) : tx(S.off)}</button></div>
      {/* QA quest1 m-6: the quest is a dev route; a coach who lands here can always get back */}
      <div className="qs-setrow"><span /><a className="qs-btn qs-btn--ghost qs-tocoach" href={(() => { try { return window.location.pathname + '?mode=coach'; } catch { return '?mode=coach'; } })()}>{tx(S.toCoach)}</a></div>
      <div className="qs-setrow"><span /><button type="button" className={'qs-btn qs-btn--ghost qs-reset' + (armed ? ' is-armed' : '')} onClick={() => { if (armed) onReset(); else { setArmed(true); window.setTimeout(() => setArmed(false), 3000); } }}>{armed ? tx(S.resetConfirm) : tx(S.reset)}</button></div>
    </main>
  );
}
