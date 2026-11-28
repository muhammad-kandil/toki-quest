/**
 * Telegram HapticFeedback for the teacher game (DECISIONS.md, 2026-11-29).
 * selectionChanged on taps, impactOccurred('medium') on decisions,
 * notificationOccurred('success') on tool discovery and endings.
 * No-op outside Telegram (and never throws). Nothing depends on it.
 */
import {
  hapticFeedbackImpactOccurred,
  hapticFeedbackNotificationOccurred,
  hapticFeedbackSelectionChanged,
} from '@telegram-apps/sdk-react';
import { isInsideTelegram } from '../telegram/bootstrap';

type Legacy = { impactOccurred?: (s: string) => void; notificationOccurred?: (t: string) => void; selectionChanged?: () => void };
const legacy = (): Legacy | undefined => {
  try { return (window as unknown as { Telegram?: { WebApp?: { HapticFeedback?: Legacy } } }).Telegram?.WebApp?.HapticFeedback; } catch { return undefined; }
};
/** Test hook: the e2e counts calls here (window.__tokiHaptics). */
const log = (kind: string) => { try { const w = window as unknown as { __tokiHaptics?: string[] }; if (w.__tokiHaptics) w.__tokiHaptics.push(kind); } catch { /* ignore */ } };

function run(kind: string, sdk: { isAvailable?: () => boolean } & ((...a: never[]) => unknown), args: unknown[], fallback: (l: Legacy) => void) {
  log(kind);
  try {
    if (isInsideTelegram() && sdk.isAvailable?.()) { (sdk as unknown as (...a: unknown[]) => unknown)(...args); return; }
  } catch { /* fall through */ }
  try { const l = legacy(); if (l) fallback(l); } catch { /* ignore */ }
}

export const haptic = {
  /** A tap on a hotspot, clue or card. */
  tap: () => run('tap', hapticFeedbackSelectionChanged as never, [], (l) => l.selectionChanged?.()),
  /** A decision committed. */
  decide: () => run('decide', hapticFeedbackImpactOccurred as never, ['medium'], (l) => l.impactOccurred?.('medium')),
  /** A tool discovered, an ending reached. */
  success: () => run('success', hapticFeedbackNotificationOccurred as never, ['success'], (l) => l.notificationOccurred?.('success')),
};
