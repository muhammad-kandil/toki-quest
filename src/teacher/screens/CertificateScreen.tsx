import { useLocale } from '../../i18n/LocaleContext';
import { adventures, resource } from '../content';
import type { TermPass } from '../dev/termPassFixture';
import { band } from '../engine/sim';
import type { GameSave } from '../engine/save';
import type { UState } from '../engine/universe';
import type { Universe } from '../types';
import { S, fmt } from '../strings';
import { SubHeader, copyText, useToast } from '../ui';

/** End-of-term certificate. Everything on it comes from the save: nothing the teacher didn't do. */
export function CertificateScreen({ save, ustate, universe: U, onBack, tp }: { save: GameSave; ustate: UState; universe: Universe; onBack: () => void; tp: TermPass }) {
  const { tx } = useLocale();
  const toast = useToast();
  const name = save.playerName || tx(S.teacher);
  const taught = adventures().filter((a) => save.completed[a.id]);
  const tried = save.tried.map((x) => resource(x.id)).filter(Boolean);
  // classroom-universe sessions are the lessons taught now (legacy adventures still count if present)
  const sessions = ustate.history;
  const endingOf = (id: string) => U.endings.find((e) => e.id === id);
  const lessons = sessions.length + taught.length;
  const lessonTitles = [...sessions.map((h) => endingOf(h.ending)).filter(Boolean).map((e) => tx(e!.title)), ...taught.map((a) => tx(a.title))];
  const ready = Object.values(ustate.students).filter((v) => sessions.length > 0 && v.understanding >= 3).length;
  const moved = ready + taught.reduce((n, a) => n + Object.values(save.completed[a.id].students).filter((s) => band(s) === 'good').length, 0);
  const badges = [
    ...sessions.map((h) => endingOf(h.ending)?.badge).filter(Boolean).filter((b, i, a) => a.findIndex((x) => x!.id === b!.id) === i),
    ...taught.map((a) => a.badges.find((b) => b.id === save.completed[a.id].badge)).filter(Boolean),
  ];
  const claimed = save.pass.claimed.includes(tp.certificate.id);
  const term = tx(tp.name).split('·')[0].trim();
  const text = fmt(tx(S.certTextU), { name, term, a: lessons, r: tried.length });

  return (
    <main className="ts-screen ts-cert">
      <SubHeader title="" onBack={onBack} backLabel={tx(S.termPass)} />
      <div className="ts-body">
        <div className="t-certificate" data-claimed={claimed}>
          <span className="t-certificate__seal" aria-hidden="true">{tp.certificate.icon}</span>
          <div className="t-eyebrow ts-cert__eyebrow">{tx(S.universeName)} · {term}</div>
          <h1 className="ts-h-lg">{tx(S.certTitle)}</h1>
          <p className="ts-hint">{tx(S.certAwarded)}</p>
          <div className="t-certificate__name ts-cert__name">{name}</div>
          <div className="t-certificate__rule" />
          <ul className="t-certificate__list">
            <li data-stat="sessions"><b>{tx(S.certSessions)}:</b> <span className="t-num">{lessons}</span>{lessonTitles.length ? ' — ' + lessonTitles.join(' · ') : ''}</li>
            <li><b>{tx(S.certTried)}:</b> <span className="t-num">{tried.length}</span>{tried.length ? ' — ' + tried.map((r) => tx(r!.title)).join(' · ') : ''}</li>
            <li><b>{tx(S.certMoved)}:</b> <span className="t-num">{moved}</span></li>
            <li><b>{tx(S.certBadges)}:</b> {badges.length ? badges.map((b) => tx(b!.title)).join(' · ') : '—'}</li>
          </ul>
          <p className="ts-cert__sign">{tx(S.certSign)}</p>
        </div>
        <div className="t-stack ts-cert__actions">
          <button type="button" className="t-btn t-btn--block ts-cert__copy" onClick={async () => { const ok = await copyText(text); toast(tx(ok ? S.copied : S.selected)); }}>{tx(S.certShare)}</button>
          <p className="ts-hint ts-cert__foot">{tx(S.certFoot)}</p>
        </div>
      </div>
    </main>
  );
}
