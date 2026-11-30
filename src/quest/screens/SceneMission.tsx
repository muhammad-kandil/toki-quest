/**
 * A scene-first mission (docs/quest/mock/SCENE_FIRST.md, approved mock docs/quest/mock/index.html).
 * The class fills the screen; the camera moves to whoever acts or speaks; characters speak in
 * their own bubbles; decisions happen in the room (dim, ring on the decider, choices over the
 * floor, the doc prompt as the headline); consequences are played as beats, then a small glass
 * card; recovery is played in the room too. One tap to start.
 *
 * The run engine (flow, first-submission scoring, readiness, seeded views, recovery, branch,
 * save) is the same as the sheet mission's; only the presentation is new.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '../../i18n/LocaleContext';
import type { Challenge, L, Mission, MissionId } from '../data/types';
import {
  advance, branchOptions, chooseBranch, chooseRecovery, choiceOptions, hintLevel, mismatches, recoveryOf, submit, submitRecovery, viewOf, titleOf, achievementEarned,
  READINESS_START, type Answer, type RunState,
} from '../engine/run';
import type { QuestSave, RunGains } from '../engine/save';
import { ROOMS as CAST_ROOMS, SCENE_BOARD, bust } from '../art/manifest';
import { Dropdown, Match, Order, type CastFace } from '../ui/Interactions';
import { QIcon } from '../ui/icons';
import { haptic } from '../../teacher/haptics';
import { S, fmt, fmtNum, pct } from '../strings';
import { isReduced, speed } from '../motion';
import { ROOMS, type Cam, type Who } from '../scene/states';
import { SCRIPTS, type Beat, type BoardKey } from '../scene/script';
import { SceneRoom, type BoardText, type SpokenLine } from '../scene/SceneRoom';
import '../scene/scene.css';

interface Props {
  mission: Mission;
  run: RunState;
  save: QuestSave;
  onRun: (r: RunState) => void;
  onFinish: (r: RunState) => RunGains | undefined;
  onExit: () => void;
  onReplay: () => void;
  onNextRoom?: (id: MissionId) => void;
  onPowerup: (id: string) => boolean;
  registerBack?: (fn: (() => void) | null) => void;
}

type Mode = 'start' | 'play' | 'decide' | 'card' | 'results';
type CardKind = 'effective' | 'less' | 'recovered' | 'nudge' | 'branch';
interface Card { kind: CardKind; text: string; hint?: string; chip?: string; go: string; onGo: () => void; moveOn?: boolean }
interface View { state: string; cam: Cam; anchor: number; board: BoardKey | null; warm: boolean }

const STUDENT: Record<Exclude<Who, 'sara'>, 'A' | 'B' | 'C' | 'D'> = { alya: 'A', dana: 'B', shaikha: 'C', meera: 'D' };
const PREVIEW = !!(window as unknown as { __QUEST_PREVIEW?: boolean }).__QUEST_PREVIEW;

export function SceneMission({ mission: m, run, onRun, onFinish, onExit, onReplay, registerBack }: Props) {
  const { tx, lang, dir } = useLocale();
  const room = ROOMS[m.id]!;
  const cast = CAST_ROOMS[m.id];
  const script = useMemo(() => SCRIPTS[m.id](m), [m]);
  const step = run.step;
  const stepI = (step as { i?: number }).i;
  const stepKey = step.t + (stepI ?? '');
  const runRef = useRef(run);
  runRef.current = run;

  const [mode, setMode] = useState<Mode>('start');
  const [view, setView] = useState<View>({ state: 's0-base', cam: 'wide', anchor: 0.42, board: null, warm: false });
  const [bubble, setBubble] = useState<SpokenLine | null>(null);
  const [caption, setCaption] = useState<string | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [locked, setLocked] = useState<string[]>([]);
  const [leave, setLeave] = useState(false);
  const [gains, setGains] = useState<RunGains | undefined>();
  const finished = useRef(false);
  const tok = useRef({ alive: false });
  const skip = useRef<(() => void) | null>(null);
  const lineN = useRef(0);

  const nameOf = (w: Who) => (w === 'sara' ? tx(m.teacher.name) : cast ? tx(cast.cast[STUDENT[w]]) : w);
  const ch: Challenge | undefined = step.t === 'challenge' || step.t === 'recovery' ? m.challenges[step.i] : undefined;
  const branch = run.branch ? m.branches.find((b) => b.id === run.branch!.id) : undefined;

  /* ---------------- the director ---------------- */
  // story time: waits scale with ?motion=fast; a tap skips the current wait (and finishes a typing line)
  const sleep = (sec: number) => new Promise<boolean>((res) => {
    const t = window.setTimeout(() => { skip.current = null; res(false); }, (sec * 1000) / speed);
    skip.current = () => { window.clearTimeout(t); skip.current = null; res(true); };
  });
  const fresh = () => { tok.current.alive = false; skip.current?.(); const t = { alive: true }; tok.current = t; return t; };

  async function beats(list: Beat[], t: { alive: boolean }) {
    for (const b of list) {
      if (!t.alive) return;
      const moves = !!(b.state || b.cam);
      if (moves || b.board !== undefined || b.warm !== undefined) {
        setView((v) => ({
          ...v,
          ...(b.state ? { state: b.state } : {}),
          ...(b.cam ? { cam: b.cam, anchor: 0.42 } : {}),
          ...(b.board !== undefined ? { board: b.board } : {}),
          ...(b.warm !== undefined ? { warm: b.warm } : {}),
        }));
      }
      // reduced motion cuts instead of moving: a shorter hold after a cut
      const hold = moves ? b.wait ?? 0.9 : b.wait ?? 0;
      if (hold) await sleep(isReduced() ? Math.min(hold, 0.5) : hold);
      if (!t.alive) return;
      if (b.cap) {
        const text = tx(b.cap);
        setCaption(text);
        await sleep(1.6 + text.length * 0.03);
        if (!t.alive) return;
        setCaption(null);
      }
      if (b.say) {
        // in Arabic an equation in a line stays left-to-right (isolated), so "x + 5 = 12" never reads "12 = 5 + x"
        const text = lang === 'ar' ? tx(b.say.line).replace(/[A-Za-z0-9][A-Za-z0-9+=×÷.\s-]*[A-Za-z0-9]|[A-Za-z0-9]/g, (s) => '\u2066' + s + '\u2069') : tx(b.say.line);
        const key = ++lineN.current;
        setBubble({ key, who: b.say.who, name: nameOf(b.say.who), text, thought: b.say.thought, teacher: b.say.who === 'sara' });
        const typing = isReduced() ? 0 : Array.from(text).length * 0.03;
        if (typing && (await sleep(typing))) setBubble((x) => (x && x.key === key ? { ...x, full: true } : x));
        if (!t.alive) return;
        await sleep(1.1 + text.length * 0.025);
        if (!t.alive) return;
        setBubble(null);
        await sleep(0.25);
      }
    }
  }

  const decideView = (i: number | 'branch') => {
    const d = script.decide(i, runRef.current);
    setView((v) => ({ ...v, state: d.state, board: d.board, cam: 'decide', anchor: 0.3, warm: false }));
    setBubble(null); setCaption(null); setCard(null);
    setMode('decide');
  };
  const showCard = (c: Card) => { setBubble(null); setCaption(null); setCard(c); setMode('card'); };
  const next = () => { haptic.tap(); setCard(null); setToast(null); setLocked([]); onRun(advance(runRef.current, m)); };

  /** The card for a challenge's first answer (also after a reload on the consequence). */
  const consequenceCard = (i: number, correct: boolean): Card => {
    const c = m.challenges[i];
    const last = i === m.challenges.length - 1;
    return correct
      ? { kind: 'effective', text: tx(c.effective), go: last ? tx(S.continue) : fmtNum(lang, fmt(tx(S.nextMinute), { m: m.challenges[i + 1].slot.replace('-', '–') })), onGo: next }
      : { kind: 'less', text: tx(c.lessEffective), go: tx(S.tryAnother), onGo: next };
  };
  const recoveredCard = (i: number, text?: string): Card => ({ kind: 'recovered', text: text ?? tx(S.recovered), hint: tx(m.challenges[i].effective), chip: tx(S.noXpRecovery), go: tx(S.continue), onGo: next });

  // one flow per step, once the player has tapped Start
  useEffect(() => {
    if (mode === 'start') return;
    const t = fresh();
    const r = runRef.current;
    void (async () => {
      setCard(null); setLocked([]);
      if (step.t === 'intro') {
        setMode('play');
        await beats(script.intro, t);
        if (t.alive) onRun(advance(runRef.current, m));
        return;
      }
      if (step.t === 'challenge') {
        const res = r.results[step.i];
        if (res) { setView((v) => ({ ...v, state: 's0-base', cam: 'class', anchor: 0.42 })); showCard(consequenceCard(step.i, res.correct)); return; }
        setMode('play');
        await beats(script.show(step.i, r), t);
        if (t.alive) decideView(step.i);
        return;
      }
      if (step.t === 'recovery') {
        const res = r.results[step.i];
        if (res?.recovered) { showCard(recoveredCard(step.i)); return; }
        if (!res?.attempts) { setMode('play'); await beats(script.recoveryIntro(step.i, r), t); }
        if (t.alive) decideView(step.i);
        return;
      }
      if (step.t === 'branch' && branch) {
        if (r.branch?.done) { showCard({ kind: 'branch', text: tx(branch.text), chip: tx(S.noXpEvent), go: tx(S.continue), onGo: next }); return; }
        setMode('play');
        await beats(script.branch(branch), t);
        if (!t.alive) return;
        if (branch.choice) decideView('branch');
        else { onRun(chooseBranch(runRef.current, m, null)); showCard({ kind: 'branch', text: tx(branch.text), chip: tx(S.noXpEvent), go: tx(S.continue), onGo: next }); }
        return;
      }
      if (step.t === 'results') {
        setMode('play');
        if (!finished.current) { finished.current = true; setGains(onFinish(r)); }
        await beats(script.results(r.xp >= 75), t);
        if (t.alive) { setMode('results'); haptic.success(); }
      }
    })();
    return () => { t.alive = false; skip.current?.(); };
  }, [stepKey, mode === 'start']); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------------- decisions ---------------- */
  const commit = async (a: Answer) => {
    if (step.t !== 'challenge') return;
    const i = step.i;
    const before = runRef.current.readiness;
    const r = submit(runRef.current, m, a);
    onRun(r.run);
    const t = fresh();
    setMode('play');
    if (r.correct) haptic.success(); else haptic.decide();
    await beats(r.correct ? script.effective(i, r.run) : script.less(i, r.run, a), t);
    if (!t.alive) return;
    if (r.correct) {
      setToast(fmtNum(lang, `+25 ${tx(S.xp)}`) + ' · ' + tx(S.readinessShort) + ' ' + pct(lang, before) + (lang === 'ar' ? ' ← ' : ' → ') + pct(lang, r.run.readiness));
      window.setTimeout(() => setToast(null), 3200 / speed);
    }
    showCard(consequenceCard(i, r.correct));
  };

  const pickRecovery = async (id: string) => {
    if (step.t !== 'recovery' || !ch) return;
    const i = step.i;
    const rec = recoveryOf(runRef.current, ch);
    const opt = rec.choice?.options.find((o) => o.id === id);
    const r = chooseRecovery(runRef.current, m, id);
    onRun(r.run);
    haptic.decide();
    const t = fresh();
    setMode('play');
    await beats(script.recoveryOutcome(i, r.run, r.effective, opt?.text), t);
    if (!t.alive) return;
    if (r.effective) { haptic.success(); showCard(recoveredCard(i, r.feedback ? tx(r.feedback) : undefined)); return; }
    const tries = r.run.results[i]?.attempts ?? 0;
    setLocked((l) => [...l, id]);
    showCard({
      kind: 'nudge', text: r.feedback ? tx(r.feedback) : tx(S.notYetRight),
      hint: hintLevel(tries) === 'full' && rec.hint ? tx(rec.hint) : undefined,
      go: tx(S.tryAnother), onGo: () => { haptic.tap(); decideView(i); }, moveOn: tries >= 2,
    });
  };

  const commitRecovery = async (a: Answer) => {
    if (step.t !== 'recovery' || !ch) return;
    const i = step.i;
    const r = submitRecovery(runRef.current, m, a);
    onRun(r.run);
    const t = fresh();
    setMode('play');
    await beats(script.recoveryOutcome(i, r.run, r.correct), t);
    if (!t.alive) return;
    if (r.correct) { haptic.success(); showCard(recoveredCard(i)); return; }
    const tries = r.run.results[i]?.attempts ?? 0;
    const rec = recoveryOf(r.run, ch);
    showCard({
      kind: 'nudge', text: tx(S.notYetRight), hint: hintLevel(tries) === 'full' && rec.hint ? tx(rec.hint) : undefined,
      go: tx(S.tryAgain), onGo: () => { haptic.tap(); decideView(i); }, moveOn: tries >= 2,
    });
  };

  const pickBranch = async (id: string) => {
    if (!branch) return;
    const o = branch.choice?.options.find((x) => x.id === id);
    onRun(chooseBranch(runRef.current, m, id));
    haptic.decide();
    const t = fresh();
    setMode('play');
    await beats(script.branchOutcome(!!o?.effective), t);
    if (!t.alive) return;
    showCard({ kind: 'branch', text: o ? tx(o.feedback) : tx(branch.text), chip: tx(S.noXpEvent), go: tx(S.continue), onGo: next });
  };

  /* ---------------- leave (two taps), skip ---------------- */
  const leaveTap = () => {
    if (leave || mode === 'start' || step.t === 'results') { tok.current.alive = false; onExit(); return; }
    haptic.tap(); setLeave(true); window.setTimeout(() => setLeave(false), 3000);
  };
  useEffect(() => { registerBack?.(leaveTap); });
  useEffect(() => () => { tok.current.alive = false; registerBack?.(null); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const onTap = (e: React.MouseEvent) => {
    if (mode !== 'play') return;
    if ((e.target as Element).closest('button, a, input, select, .sf-decide, .sf-card')) return;
    skip.current?.();
  };

  /* ---------------- the live board ---------------- */
  const boardDef = SCENE_BOARD[m.id];
  // an equation stays left-to-right with Arabic-Indic digits: LRM marks stop bidi reordering
  const ltrEq = (s: string) => (lang === 'ar' ? '‎' + fmtNum(lang, s).split(' ').join('‎ ‎') + '‎' : s);
  const board: BoardText | null = !boardDef || !view.board ? null
    : view.board === 'intention' ? { key: 'intention', lines: [tx(boardDef.content.intention)], tone: 'plain', ticks: 3 }
    : view.board === 'solution' ? { key: 'solution', lines: [ltrEq(boardDef.content.solution + ' ✓')], tone: 'ok', ltr: true }
    : { key: 'equation', lines: [ltrEq(boardDef.content.equation)], tone: 'plain', ltr: true };

  /* ---------------- decision content ---------------- */
  const groupCast = useMemo(() => {
    const who: ('A' | 'B' | 'C' | 'D')[][] = [['A', 'D'], ['B', 'D'], ['C', 'D']];
    return Object.fromEntries(m.challenges[3].groups.map((g, i) => [g.id, (who[i] ?? ['D']).map((w): CastFace => {
      const nm = cast ? tx(cast.cast[w]) : w;
      return { who: w, name: nm, initial: Array.from(nm)[0] ?? '', src: bust(m.id, w) };
    })]));
  }, [m.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const chView = useMemo(() => (ch ? viewOf(run, ch) : undefined), [ch, run.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const L = lang === 'ar' ? ['أ', 'ب', 'ج', 'د'] : ['A', 'B', 'C', 'D'];

  let decide: React.ReactNode = null;
  if (mode === 'decide') {
    let head = '';
    let sub: string | undefined;
    let body: React.ReactNode = null;
    let kind = '';
    if (step.t === 'challenge' && ch && chView) {
      head = tx(ch.prompt); kind = ch.kind;
      if (ch.kind === 'mcq') body = <Choices items={chView.mcq!.map((o) => ({ id: o.id, text: o.text }))} letters={L} onPick={(id) => void commit({ kind: 'mcq', choice: id })} />;
      else if (ch.kind === 'order') body = <Order items={chView.order!} onSubmit={(a) => void commit(a)} />;
      else if (ch.kind === 'dropdown') body = <Dropdown template={tx(ch.template)} slots={chView.dropdown!} onSubmit={(a) => void commit(a)} />;
      else body = <Match groups={chView.match!.groups} responses={chView.match!.responses} onSubmit={(a) => void commit(a)} cast={groupCast} accent="#4b2e83" />;
    } else if (step.t === 'recovery' && ch && chView) {
      const rec = recoveryOf(run, ch);
      const res = run.results[step.i];
      const lastTry = res && !res.recovered ? res.last : undefined;
      if (rec.task === 'choose' && rec.choice) {
        head = tx(rec.choice.prompt); kind = 'choose';
        body = <Choices items={choiceOptions(run, rec.choice, `${ch.id}:recovery:${run.variant ?? ''}`)} letters={L} locked={locked} onPick={(id) => void pickRecovery(id)} />;
      } else {
        head = tx(ch.prompt); sub = tx(S.recoveryTry); kind = ch.kind;
        const flagged = lastTry ? mismatches(ch, lastTry) : [];
        const k = res?.attempts ?? 0;
        if (ch.kind === 'order') body = <Order key={k} items={chView.order!} flagged={flagged} initial={lastTry?.kind === 'order' ? lastTry.order : undefined} onSubmit={(a) => void commitRecovery(a)} />;
        else if (ch.kind === 'match') body = <Match key={k} groups={chView.match!.groups} responses={chView.match!.responses} flagged={flagged} initial={lastTry?.kind === 'match' ? lastTry.pairs : undefined} onSubmit={(a) => void commitRecovery(a)} cast={groupCast} accent="#4b2e83" />;
        else if (ch.kind === 'dropdown') body = <Dropdown key={k} template={tx(ch.template)} slots={chView.dropdown!} flagged={flagged} initial={lastTry?.kind === 'dropdown' ? lastTry.picks : undefined} onSubmit={(a) => void commitRecovery(a)} />;
        else body = <Choices items={chView.mcq!.map((o) => ({ id: o.id, text: o.text }))} letters={L} onPick={(id) => void commitRecovery({ kind: 'mcq', choice: id })} />;
      }
    } else if (step.t === 'branch' && branch?.choice) {
      head = tx(branch.choice.prompt); kind = 'branch';
      body = <Choices items={branchOptions(run, branch)} letters={L} onPick={(id) => void pickBranch(id)} />;
    }
    decide = (
      <section className={'sf-decide is-' + kind} data-kind={kind} aria-label={head}>
        <Prompt key={stepKey + kind} text={head} more={tx(S.readMore)} />
        {sub && <p className="sf-sub">{sub}</p>}
        {body}
      </section>
    );
  }

  /* ---------------- HUD ---------------- */
  const pips = m.challenges.map((_, i) => {
    const r = run.results[i];
    if (r) return r.correct ? 'done' : r.recovered ? 'ring' : 'miss';
    return (step.t === 'challenge' || step.t === 'recovery') && step.i === i ? 'now' : '';
  });

  const resultsCard = mode === 'results' ? (() => {
    const title = titleOf(run.xp);
    const ach = achievementEarned(run.xp);
    return (
      <div className="sf-card sf-end is-on qs-results" data-title={title} data-xp={run.xp}>
        <small className="sf-kick">{fmtNum(lang, tx(S.missionDone))} · {tx(S.subject[m.id])}</small>
        <h3 className="sf-end__h">{tx(title === 'purposeful' ? S.purposeful : S.developing)}</h3>
        <p className="sf-end__xp"><QIcon name="gstar" size={20} /><b className="t-num">{fmtNum(lang, fmt(tx(S.outOf), { n: run.xp, of: 100 }))}</b></p>
        <ol className="sf-marks" aria-label={tx(S.summary)}>
          {m.challenges.map((c, i) => { const r = run.results[i]; return <li key={c.id} className={r?.correct ? 'is-good' : r?.recovered ? 'is-rec' : 'is-less'} title={tx(c.title)}>{r?.correct && <QIcon name="check" size={13} />}</li>; })}
        </ol>
        <p className="sf-end__row"><span>{tx(S.readinessShort)} <small>({tx(S.simulated)})</small></span><bdi className="t-num">{pct(lang, READINESS_START)}{lang === 'ar' ? ' ← ' : ' → '}{pct(lang, run.readiness)}</bdi></p>
        <p className={'sf-end__ach' + (ach ? ' is-earned' : '')} data-achievement={ach ? '1' : '0'}>
          <QIcon name={ach ? 'insight' : 'lock'} size={18} /><span><b>{tx(m.achievement)}</b>{!ach && <em> · {fmtNum(lang, tx(S.achievementLocked))}</em>}</span>
        </p>
        {gains && (gains.notes > 0 || gains.passSteps > 0) && (
          <p className="sf-note">{[gains.notes > 0 ? fmtNum(lang, fmt(tx(S.notesEarned), { n: gains.notes })) : '', gains.passSteps > 0 ? fmtNum(lang, fmt(tx(S.passSteps), { n: gains.passSteps })) : ''].filter(Boolean).join(' · ')}</p>
        )}
        <p className="sf-note">{tx(S.readinessNote)}</p>
        <div className="sf-row">
          <button type="button" className="sf-btn sf-btn--ghost qs-replay" onClick={() => { haptic.tap(); onReplay(); }}><QIcon name="replay" size={16} /><span>{tx(S.replay)}</span></button>
          <button type="button" className="sf-btn qs-tocampus" onClick={() => { haptic.tap(); onExit(); }}><span>{tx(S.backToCampus)}</span></button>
        </div>
      </div>
    );
  })() : null;

  return (
    <main className={'sf-app' + (mode === 'decide' ? ' is-deciding' : '')} dir={dir} onClick={onTap}
      data-mode={mode} data-step={step.t + (stepI ?? '')} data-xp={run.xp} data-readiness={run.readiness} data-variant={run.variant ?? ''}
      data-branch={run.branch ? `${run.branch.id}@${run.branch.after}` : ''}>
      <SceneRoom room={room} state={view.state} cam={view.cam} anchor={view.anchor} board={board} warm={view.warm}
        dim={mode === 'decide' || mode === 'results' || mode === 'start'} ring={mode === 'decide' ? 'sara' : null}
        bubble={bubble} caption={caption} dir={dir} label={tx(m.title)} num={ltrEq} />

      <header className="sf-hud">
        <span className="sf-pill sf-pill--l">
          <button type="button" className="sf-back qs-leave" aria-label={tx(S.back)} onClick={(e) => { e.stopPropagation(); leaveTap(); }}><QIcon name="back" size={18} /></button>
          <span className="sf-subj">{tx(S.subject[m.id])}</span>
          <span className="sf-pips" aria-label={fmt(tx(S.challengeShort), { n: Math.min(4, (stepI ?? 0) + 1), of: 4 })}>
            {pips.map((p, i) => <i key={i} className={p ? 'is-' + p : ''} />)}
          </span>
        </span>
        <span className="sf-pill sf-xp"><QIcon name="gstar" size={14} /><b className="t-num">{fmtNum(lang, run.xp)}</b>{tx(S.xp)}</span>
      </header>

      {toast && <div className="sf-toast" role="status">{toast}</div>}
      {leave && <p className="sf-toast sf-toast--leave" role="status">{tx(S.leaveConfirm)}</p>}
      {mode === 'play' && <span className="sf-tap" aria-hidden="true">{tx(S.tapSkip)}</span>}

      {decide}

      {card && mode === 'card' && (
        <div className={'sf-card is-on is-' + card.kind} data-card={card.kind} aria-live="polite">
          <small className="sf-kick">{tx(card.kind === 'effective' ? S.effective : card.kind === 'recovered' ? S.momentRecovered : card.kind === 'branch' ? S.event : S.lessEffective)}</small>
          <p className="sf-card__line">{card.text}</p>
          {card.hint && <p className="sf-card__hint">{card.kind === 'nudge' ? <b>{tx(S.hint)}: </b> : null}{card.hint}</p>}
          {card.chip && <span className="sf-chip">{card.chip}</span>}
          <button type="button" className="sf-btn sf-go qs-continue" onClick={(e) => { e.stopPropagation(); card.onGo(); }}>{card.go}<span className="sf-chev"><QIcon name="next" size={16} /></span></button>
          {card.moveOn && <button type="button" className="sf-link qs-moveon" onClick={(e) => { e.stopPropagation(); next(); }}>{tx(S.moveOn)}</button>}
        </div>
      )}

      {resultsCard}

      {mode === 'start' && (
        <div className="sf-start">
          <small>{fmtNum(lang, tx(S.missionLine))}</small>
          <h1>{tx(m.title)}</h1>
          <p>{tx(S.subject[m.id])} · {fmtNum(lang, fmt(tx(S.gradeN), { n: m.grade }))} · {tx(m.teacher.name)}<br />{tx(m.topic)}</p>
          <button type="button" className="sf-btn sf-btn--paper sf-play qs-start" onClick={(e) => { e.stopPropagation(); haptic.decide(); setMode('play'); }}>
            {step.t === 'intro' ? tx(S.start) : tx(S.continueMission)}<span className="sf-chev"><QIcon name="next" size={17} /></span>
          </button>
          {PREVIEW ? null : <span className="sf-start__foot">{tx(S.challengesXp)}</span>}
        </div>
      )}
    </main>
  );
}

/** The doc prompt as the headline: verbatim, three lines, a "Read more" tap opens the rest. */
function Prompt({ text, more }: { text: string; more: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => { const e = ref.current; if (e && !open) setCut(e.scrollHeight > e.clientHeight + 1); }, [text, open]);
  return (
    <>
      <h2 ref={ref} className={'sf-head' + (open ? '' : ' is-clamped')}>{text}</h2>
      {cut && !open && <button type="button" className="sf-more" onClick={(e) => { e.stopPropagation(); setOpen(true); }}>{more}</button>}
    </>
  );
}

/** Choices rise over the floor (one tap decides). */
function Choices({ items, letters, locked = [], onPick }: { items: { id: string; text: L }[]; letters: string[]; locked?: string[]; onPick: (id: string) => void }) {
  const { tx } = useLocale();
  const [on, setOn] = useState(false);
  useEffect(() => { const r = window.requestAnimationFrame(() => setOn(true)); return () => window.cancelAnimationFrame(r); }, []);
  return (
    <div className={'sf-choices' + (on ? ' is-on' : '')} role="group">
      {items.map((o, i) => (
        <button key={o.id} type="button" className={'sf-choice qs-opt' + (locked.includes(o.id) ? ' is-locked' : '')} data-opt={o.id} disabled={locked.includes(o.id)}
          style={{ WebkitTransitionDelay: `${i * 70}ms`, transitionDelay: `${i * 70}ms` }}
          onClick={(e) => { e.stopPropagation(); haptic.tap(); onPick(o.id); }}>
          <i aria-hidden="true">{letters[i]}</i><span>{tx(o.text)}</span>
        </button>
      ))}
    </div>
  );
}
