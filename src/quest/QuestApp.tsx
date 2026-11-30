/**
 * Alef Classroom Quest (?mode=quest). A new app beside the coach game and the
 * retired teacher game; it reuses their plumbing: Telegram bootstrap + back
 * button, sanitised CloudStorage (chunked, local mirror), EN/AR with full RTL,
 * haptics, seeded randomness.
 * QA: ?seed=N (run seed), ?branch=<id|none>&at=1|2, ?motion=fast|off, ?reset=1.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { mountBackButton, showBackButton, hideBackButton, onBackButtonClick, offBackButtonClick } from '@telegram-apps/sdk-react';
import { LocaleProvider, detectInitialLang } from '../i18n/LocaleContext';
import type { Lang } from '../i18n/types';
import { bootstrapTelegram } from '../telegram/bootstrap';
import { loadJSON, saveJSON } from '../telegram/storage';
import type { MissionId } from './data/types';
import { mission } from './content';
import { startRun, type RunState } from './engine/run';
import { buy, claimPass, equip, finishRun, newSave, normalizeSave, runSeed, usePowerup, type QuestSave } from './engine/save';
import { setReducedMotion } from './motion';
import { Campus } from './screens/Campus';
import { MissionScreen } from './screens/Mission';
import { SceneMission } from './screens/SceneMission';
import { hasSceneFirst } from './scene/states';
import { Notebook, Pass, Settings, Shop } from './screens/Meta';
import { revealAboveBar } from './ui/Interactions';
import { S } from './strings';
import './theme.css';
import './quest.css';

const KEY = 'quest:v1';
type Screen = 'campus' | 'mission' | 'notebook' | 'shop' | 'pass' | 'settings';

const qs = (() => { try { return new URLSearchParams(window.location.search); } catch { return new URLSearchParams(); } })();
const QA_SEED = qs.get('seed') !== null && /^\d+$/.test(qs.get('seed')!) ? Number(qs.get('seed')) : undefined;
const QA_BRANCH = qs.get('branch') ?? undefined;
const QA_AT = qs.get('at') === '1' ? 1 : qs.get('at') === '2' ? 2 : undefined;

const legacyBack = () => { try { return (window as unknown as { Telegram?: { WebApp?: { BackButton?: { show?: () => void; hide?: () => void; onClick?: (f: () => void) => void; offClick?: (f: () => void) => void } } } }).Telegram?.WebApp?.BackButton; } catch { return undefined; } };

export default function QuestApp() {
  const [save, setSave] = useState<QuestSave>(() => newSave((Math.random() * 2 ** 32) >>> 0));
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<Screen>('campus');
  const [lang, setLangState] = useState<Lang>(detectInitialLang());
  const [runKey, setRunKey] = useState(0);
  const saveRef = useRef(save);
  saveRef.current = save;
  const screenRef = useRef(screen);
  screenRef.current = screen;

  /* ---------- load / persist ---------- */
  useEffect(() => {
    bootstrapTelegram();
    (async () => {
      try {
        if (qs.get('reset') === '1') { await saveJSON(KEY, null); }
        const raw = await Promise.race([loadJSON<unknown>(KEY), new Promise<undefined>((r) => setTimeout(() => r(undefined), 2500))]);
        if (raw) { const s = normalizeSave(raw, saveRef.current.seedBase); setSave(s); if (s.lang) setLangState(s.lang); setReducedMotion(s.settings.reducedMotion || qs.get('motion') === 'off'); }
        else setReducedMotion(qs.get('motion') === 'off');
      } catch { /* fresh */ }
      setLoaded(true);
    })();
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const t = window.setTimeout(() => { void saveJSON(KEY, save); }, 250);
    return () => window.clearTimeout(t);
  }, [save, loaded]);
  const update = useCallback((fn: (s: QuestSave) => QuestSave) => setSave((s) => fn(s)), []);

  /* ---------- language ---------- */
  const setLang = useCallback((l: Lang) => { setLangState(l); update((s) => ({ ...s, lang: l })); }, [update]);
  useEffect(() => { try { document.title = lang === 'ar' ? S.appName.ar : S.appName.en; } catch { /* ignore */ } }, [lang]);

  /* ---------- back (Telegram + browser) ---------- */
  // In a mission, browser / Android / Telegram Back follows the HUD ‹: two taps (QA quest1 m-2, teacher-game rule)
  const missionBack = useRef<(() => void) | null>(null);
  const goBack = useCallback(() => {
    if (screenRef.current === 'mission' && missionBack.current) { missionBack.current(); return; }
    if (screenRef.current !== 'campus') setScreen('campus');
  }, []);
  useEffect(() => {
    try { window.history.pushState({ quest: 1 }, ''); } catch { /* ignore */ }
    const onPop = () => { goBack(); try { window.history.pushState({ quest: 1 }, ''); } catch { /* ignore */ } };
    window.addEventListener('popstate', onPop);
    let off: (() => void) | undefined;
    try {
      if (mountBackButton.isAvailable()) mountBackButton();
      if (onBackButtonClick.isAvailable()) { const fn = () => goBack(); onBackButtonClick(fn); off = () => { try { offBackButtonClick(fn); } catch { /* ignore */ } }; }
    } catch { /* not in Telegram */ }
    const l = legacyBack(); const lfn = () => goBack();
    if (!off) l?.onClick?.(lfn);
    return () => { window.removeEventListener('popstate', onPop); off?.(); l?.offClick?.(lfn); };
  }, [goBack]);
  useEffect(() => {
    const visible = screen !== 'campus';
    try {
      if (visible ? showBackButton.isAvailable() : hideBackButton.isAvailable()) (visible ? showBackButton : hideBackButton)();
      else { const l = legacyBack(); if (visible) l?.show?.(); else l?.hide?.(); }
    } catch { /* ignore */ }
    try { window.scrollTo(0, 0); } catch { /* ignore */ }
  }, [screen]);

  /* ---------- runs ---------- */
  const play = (id: MissionId) => {
    const m = mission(id);
    if (!m) return;
    update((s) => {
      const seed = runSeed(s, QA_SEED);
      const run = startRun(m, seed, Date.now(), QA_BRANCH ? { id: QA_BRANCH, after: QA_AT } : QA_AT ? { after: QA_AT } : undefined);
      return { ...s, runsStarted: s.runsStarted + 1, active: run };
    });
    setRunKey((k) => k + 1);
    setScreen('mission');
  };
  const onRun = useCallback((r: RunState) => update((s) => ({ ...s, active: r })), [update]);
  const onFinish = (r: RunState) => {
    const res = finishRun(saveRef.current, r);
    setSave({ ...res.save, active: r });
    return res.gains;
  };
  const exitMission = () => {
    update((s) => (s.active?.step.t === 'results' ? { ...s, active: undefined } : s));
    setScreen('campus');
  };

  const active = save.active;
  const activeMission = active ? mission(active.mission) : undefined;

  let body: React.ReactNode;
  if (!loaded) body = <main className="qs-loading" aria-busy="true"><span>{lang === 'ar' ? S.appName.ar : S.appName.en}</span></main>;
  else if (screen === 'mission' && active && activeMission) {
    // a subject with a scene-first room plays in it (docs/quest/mock/SCENE_FIRST.md); the others keep the sheet
    const Screen = hasSceneFirst(activeMission.id) ? SceneMission : MissionScreen;
    body = (
      <Screen key={runKey + ':' + active.seed} mission={activeMission} run={active} save={save} onRun={onRun} onFinish={onFinish}
        onExit={exitMission} onReplay={() => play(active.mission)} onNextRoom={(id) => play(id)} registerBack={(fn) => { missionBack.current = fn; }}
        onPowerup={(id) => { const r = usePowerup(saveRef.current, id); if (r.ok) setSave(r.save); return r.ok; }} />
    );
  } else if (screen === 'notebook') body = <Notebook save={save} onBack={() => setScreen('campus')} />;
  else if (screen === 'shop') body = <Shop save={save} onBack={() => setScreen('campus')} onBuy={(id) => update((s) => buy(s, id))} onEquip={(id) => update((s) => equip(s, id))} />;
  else if (screen === 'pass') body = <Pass save={save} onBack={() => setScreen('campus')} onClaim={(n) => update((s) => claimPass(s, n))} />;
  else if (screen === 'settings') {
    body = (
      <Settings save={save} onBack={() => setScreen('campus')} onLang={() => setLang(lang === 'en' ? 'ar' : 'en')}
        onMotion={() => update((s) => { const v = !s.settings.reducedMotion; setReducedMotion(v); return { ...s, settings: { ...s.settings, reducedMotion: v } }; })}
        onReset={() => { const fresh = newSave(save.seedBase); setSave(fresh); setScreen('campus'); }} />
    );
  } else {
    body = <Campus save={save} onPlay={play} onContinue={() => { setRunKey((k) => k + 1); setScreen('mission'); }} go={setScreen} onLang={() => setLang(lang === 'en' ? 'ar' : 'en')} />;
  }

  return (
    <LocaleProvider lang={lang} onChange={setLang}>
      {/* QA quest2 m-7: a keyboard-focused control is never left under the sticky Confirm bar or the HUD */}
      <div className="quest-app" data-screen={screen} data-lang={lang} onFocusCapture={(e) => revealAboveBar(e.target as Element, true)}>{body}</div>
    </LocaleProvider>
  );
}
