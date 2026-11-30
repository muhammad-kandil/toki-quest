/**
 * For the e2e only: prints each mission's answer keys (and branch ids) as JSON, so the
 * harness can play effective and less effective paths. The app never renders these.
 *   npx vite-node tools/quest/dump-keys.ts
 */
import { missions } from '../../src/quest/content';
import { hasSceneFirst } from '../../src/quest/scene/states';

const out = missions().map((m) => ({
  id: m.id,
  sceneFirst: hasSceneFirst(m.id),
  title: m.title,
  achievement: m.achievement,
  branches: m.branches.map((b) => ({ id: b.id, options: b.choice?.options.map((o) => ({ id: o.id, effective: o.effective })) ?? [] })),
  recovery: m.challenges.map((c) => ({
    task: c.recovery.task,
    good: c.recovery.choice?.options.find((o) => o.effective)?.id,
    bad: c.recovery.choice?.options.find((o) => !o.effective)?.id,
    variants: Object.fromEntries((c.recovery.variants ?? []).map((v) => [v.id, { good: v.choice.options.find((o) => o.effective)!.id, bad: v.choice.options.find((o) => !o.effective)!.id }])),
  })),
  challenges: m.challenges.map((c) => {
    switch (c.kind) {
      case 'mcq': return { kind: c.kind, correct: c.correct, all: c.options.map((o) => o.id) };
      case 'order': return { kind: c.kind, correct: c.correctOrder };
      case 'dropdown': return { kind: c.kind, correct: [c.slots[0].correct, c.slots[1].correct], all: [c.slots[0].options.map((o) => o.id), c.slots[1].options.map((o) => o.id)] };
      case 'match': return { kind: c.kind, correct: c.pairs };
    }
  }),
}));
process.stdout.write('KEYS' + JSON.stringify(out) + '\n');
