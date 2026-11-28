import { useLocale } from '../../i18n/LocaleContext';
import { sfx } from '../../audio/sfx';
import { adventures, getTermPass, getUniverse, resource } from '../content';
import { decodePath } from '../engine/sim';
import { markShared, type GameSave } from '../engine/save';
import { scenarioAdventure, scenarioByCode, type UState } from '../engine/universe';
import { S, fmt } from '../strings';
import { SubHeader, useToast } from '../ui';
import { CommunityPanel, useShareText } from '../components/CommunityPanel';
import { ClassScene } from '../components/ClassScene';
import type { Adventure } from '../types';

function Topic({ adv, save, update }: { adv: Adventure; save: GameSave; update: (fn: (s: GameSave) => GameSave) => void }) {
  const { tx } = useLocale();
  const toast = useToast();
  const c = save.completed[adv.id];
  const path = c ? decodePath(c.path) : [];
  const found = adv.events.flatMap((e) => e.choices.map((x) => x.resource)).filter((r): r is string => !!r && save.toolkit.includes(r));
  const text = useShareText(adv, path, found);
  return (
    <section className="t-card t-stack--3">
      <CommunityPanel adv={adv} shareText={c ? text : undefined} onShared={() => {
        let credited = false;
        update((s) => { const r = markShared(s, adv.id, getTermPass().stages.length); credited = r.credited; return r.save; });
        if (credited) window.setTimeout(() => toast(tx(S.passStage)), 1500);
      }} />
    </section>
  );
}

/**
 * One finished classroom-universe session as a community topic: the ending is
 * the topic, the share text names the path, the ending and the tools found.
 * Examples come from the path's scenarios when content provides them.
 */
function SessionTopic({ h, ustate, save, update }: { h: UState['history'][number]; ustate: UState; save: GameSave; update: (fn: (s: GameSave) => GameSave) => void }) {
  const { tx } = useLocale();
  const toast = useToast();
  const U = getUniverse();
  const ending = U.endings.find((e) => e.id === h.ending);
  const entry = scenarioByCode(U, U.entry);
  if (!entry || !ending) return null;
  const scs = h.path.map((c) => scenarioByCode(U, c)).filter(Boolean);
  const examples = scs.flatMap((s) => s!.communityExamples ?? []);
  const adv: Adventure = {
    ...scenarioAdventure(entry, ustate),
    communityTopic: { en: `${fmt(S.sessionN.en, { n: h.session })} · ${ending.title.en}`, ar: `${fmt(S.sessionN.ar, { n: h.session })} · ${ending.title.ar}` },
    communityExamples: examples,
  };
  const tools = scs.flatMap((s) => s!.discovers ?? []).filter((t, i, a) => a.indexOf(t) === i && ustate.tools.includes(t));
  const path = scs.map((s) => tx(s!.title)).join(' → ');
  const r = tools[0] && resource(tools[0]);
  const text = fmt(tx(S.sessionShare), { e: tx(ending.title) }) + ' ' + path + '.' + (r ? fmt(tx(S.shareRes), { r: tx(r.title) }) : '')
    + (scs.length && scs[scs.length - 1]!.takeaway ? ' ' + tx(scs[scs.length - 1]!.takeaway!) : '');
  return (
    <section className="t-card t-stack--3" data-topic={'session-' + h.session}>
      <CommunityPanel adv={adv} shareText={text} onShared={() => {
        let credited = false;
        update((s) => { const x = markShared(s, 'session-' + h.session, getTermPass().stages.length); credited = x.credited; return x.save; });
        if (credited) window.setTimeout(() => toast(tx(S.passStage)), 1500);
      }} />
    </section>
  );
}

export function CommunityScreen({ save, ustate, update, onBack }: { save: GameSave; ustate: UState; update: (fn: (s: GameSave) => GameSave) => void; onBack: () => void }) {
  const { tx } = useLocale();
  const topics = adventures().filter((a) => save.completed[a.id]);
  const sessions = [...ustate.history].reverse();
  const empty = topics.length === 0 && sessions.length === 0;
  return (
    <main className="ts-screen ts-community">
      <SubHeader title={tx(S.communityName)} onBack={onBack} />
      <div className="ts-body t-stack--3">
        {empty && (
          <section className="t-card t-stack--3 ts-comm-empty" data-empty="1">
            <div className="ts-comm-empty__scene"><ClassScene label={tx(S.universeName)} /></div>
            <h2>{tx(S.communityEmptyTitle)}</h2>
            <p className="ts-hint">{tx(S.communityEmpty)}</p>
            <button type="button" className="t-btn t-btn--block ts-comm-empty__back" onClick={() => { sfx.play('tap'); onBack(); }}>{tx(S.toCampus)}</button>
          </section>
        )}
        {sessions.map((h) => <SessionTopic key={'s' + h.session} h={h} ustate={ustate} save={save} update={update} />)}
        {[...topics].reverse().map((a) => <Topic key={a.id} adv={a} save={save} update={update} />)}
      </div>
    </main>
  );
}
