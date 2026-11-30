/**
 * Quest engine tests: scoring rules (DIRECTION.md), flow with recovery and the branch
 * event, seeded views, meta (Term Pass, notes, shop, notebook). Run: npm run test:quest
 */
import assert from 'node:assert/strict';
import { missions } from '../../src/quest/content';
import type { Challenge, Mission } from '../../src/quest/data/types';
import {
  advance, branchOptions, chooseBranch, chooseRecovery, drawBranch, drawVariant, grade, hintLevel, mismatches, nextStep, recoveryOf, startRun, submit, submitRecovery, titleOf, viewOf,
  READINESS_START, type Answer, type RunState,
} from '../../src/quest/engine/run';
import { buy, claimPass, equip, finishRun, newSave, normalizeSave, PASS_STAGES, runSeed, usePowerup } from '../../src/quest/engine/save';
import { shuffleKeyed } from '../../src/quest/engine/rng';

let n = 0;
const test = (name: string, fn: () => void) => { try { fn(); n++; console.log('  ok  ' + name); } catch (e) { console.error('  FAIL ' + name); throw e; } };

const right = (c: Challenge): Answer => {
  switch (c.kind) {
    case 'mcq': return { kind: 'mcq', choice: c.correct };
    case 'order': return { kind: 'order', order: [...c.correctOrder] };
    case 'dropdown': return { kind: 'dropdown', picks: [c.slots[0].correct, c.slots[1].correct] };
    case 'match': return { kind: 'match', pairs: { ...c.pairs } };
  }
};
const wrong = (c: Challenge): Answer => {
  switch (c.kind) {
    case 'mcq': return { kind: 'mcq', choice: c.options.find((o) => o.id !== c.correct)!.id };
    case 'order': return { kind: 'order', order: [...c.correctOrder].reverse() };
    case 'dropdown': return { kind: 'dropdown', picks: [c.slots[0].options.find((o) => o.id !== c.slots[0].correct)!.id, c.slots[1].correct] };
    case 'match': { const g = Object.keys(c.pairs); const p = { ...c.pairs }; [p[g[0]], p[g[1]]] = [p[g[1]], p[g[0]]]; return { kind: 'match', pairs: p }; }
  }
};

/** Play a recovery: one miss first, then the effective move (a decision or a re-attempt). */
function recover(r: RunState, m: Mission, i: number): RunState {
  const c = m.challenges[i];
  const rec = recoveryOf(r, c);
  if (rec.task === 'choose' && rec.choice) {
    const bad = rec.choice.options.find((o) => !o.effective)!, good = rec.choice.options.find((o) => o.effective)!;
    const a = chooseRecovery(r, m, bad.id);
    assert.equal(a.effective, false);
    const b = chooseRecovery(a.run, m, good.id);
    assert.equal(b.effective, true);
    return b.run;
  }
  const a = submitRecovery(r, m, wrong(c));
  assert.equal(a.correct, false);
  return submitRecovery(a.run, m, right(c)).run;
}

/** Play a run: `good[i]` decides challenge i; recovery solved on the second try; branch choice first option. */
function play(m: Mission, seed: number, good: boolean[], force?: Parameters<typeof startRun>[3]): RunState {
  let r = startRun(m, seed, 0, force);
  for (let g = 0; g < 40 && r.step.t !== 'results'; g++) {
    const s = r.step;
    if (s.t === 'challenge') r = submit(r, m, good[s.i] ? right(m.challenges[s.i]) : wrong(m.challenges[s.i])).run;
    else if (s.t === 'recovery') r = recover(r, m, s.i); else if (s.t === 'branch') {
      const b = m.branches.find((x) => x.id === r.branch!.id)!;
      r = chooseBranch(r, m, b.choice?.options[0].id ?? null);
    }
    r = advance(r, m);
  }
  return r;
}

for (const m of missions()) {
  test(`[${m.id}] grading: the key is right, a wrong answer is wrong, mismatches name parts only`, () => {
    for (const c of m.challenges) {
      assert.ok(grade(c, right(c)), c.id);
      assert.ok(!grade(c, wrong(c)), c.id + ' wrong');
      assert.deepEqual(mismatches(c, right(c)), []);
      assert.ok(mismatches(c, wrong(c)).length > 0);
    }
  });

  test(`[${m.id}] scoring: 25 XP per challenge on the first submission only, capped at 100; readiness 40 +15 / +3`, () => {
    const all = play(m, 1, [true, true, true, true], { id: 'none' });
    assert.equal(all.xp, 100);
    assert.equal(all.readiness, READINESS_START + 4 * 15);
    assert.equal(titleOf(all.xp), 'purposeful');
    const none = play(m, 1, [false, false, false, false], { id: 'none' });
    assert.equal(none.xp, 0, 'recovery never adds XP');
    assert.equal(none.readiness, READINESS_START + 4 * 3);
    assert.equal(titleOf(none.xp), 'developing');
    assert.ok(none.results.every((x) => x!.recovered && x!.attempts === 2));
    const three = play(m, 1, [true, false, true, true], { id: 'none' });
    assert.equal(three.xp, 75);
    assert.equal(titleOf(three.xp), 'purposeful', '≥ 75 is a Purposeful Launch');
    assert.equal(titleOf(50), 'developing');
    // a second submit on the same challenge changes nothing
    let r = advance(startRun(m, 2, 0, { id: 'none' }), m);
    r = submit(r, m, wrong(m.challenges[0])).run;
    const again = submit(r, m, right(m.challenges[0]));
    assert.equal(again.run.xp, 0);
    assert.equal(again.correct, false);
  });

  test(`[${m.id}] flow: intro → C1..C4 → results; a miss goes through recovery; one branch between C2 and C4`, () => {
    const b = m.branches[1];
    for (const after of [1, 2] as const) {
      let r = startRun(m, 3, 0, { id: b.id, after });
      const seen: string[] = [];
      for (let g = 0; g < 40 && r.step.t !== 'results'; g++) {
        const s = r.step;
        seen.push(s.t === 'challenge' || s.t === 'recovery' ? `${s.t[0]}${s.i}` : s.t);
        if (s.t === 'challenge') r = submit(r, m, s.i === 0 ? wrong(m.challenges[0]) : right(m.challenges[s.i])).run;
        if (s.t === 'recovery') r = recover(r, m, s.i);
        if (s.t === 'branch') r = chooseBranch(r, m, b.choice!.options.find((o) => !o.effective)!.id);
        r = advance(r, m);
      }
      const at = after === 1 ? 'c1' : 'c2';
      assert.deepEqual(seen, ['intro', 'c0', 'r0', 'c1', ...(after === 1 ? ['branch'] : []), 'c2', ...(after === 2 ? ['branch'] : []), 'c3'], at);
      assert.equal(r.branch!.effective, false);
      assert.equal(r.xp, 75, 'a branch never adds XP');
    }
  });

  test(`[${m.id}] seeded views: same seed same order, options shuffled, order task never starts solved, no key in the view`, () => {
    const r1 = startRun(m, 77), r2 = startRun(m, 77);
    for (const c of m.challenges) assert.deepEqual(viewOf(r1, c), viewOf(r2, c));
    const pos: number[] = [0, 0, 0, 0, 0, 0];
    let total = 0;
    const c1 = m.challenges[0];
    for (let seed = 1; seed <= 400; seed++) {
      const r = startRun(m, seed);
      const v = viewOf(r, c1).mcq!;
      pos[v.findIndex((o) => o.id === c1.correct)]++; total++;
      const o = viewOf(r, m.challenges[1]).order!;
      assert.notDeepEqual(o.map((x) => x.id), m.challenges[1].correctOrder);
    }
    assert.ok(Math.max(...pos) / total < 0.4, 'the right option is not given away by position: ' + pos.join('/'));
    const v = JSON.stringify(viewOf(r1, m.challenges[3]));
    assert.ok(!v.includes('pairs') && !v.includes('correct'), 'views carry no answer key');
    for (const b of m.branches) if (b.choice) assert.equal(branchOptions(r1, b).length, b.choice.options.length);
  });

  test(`[${m.id}] branch draw: at most one, seeded, between C2 and C4, about 4 runs in 5`, () => {
    let some = 0;
    for (let seed = 0; seed < 1000; seed++) {
      const b = drawBranch(m, seed);
      assert.deepEqual(b, drawBranch(m, seed));
      if (b) { some++; assert.ok(b.after === 1 || b.after === 2); assert.ok(m.branches.some((x) => x.id === b.id)); }
    }
    assert.ok(some > 700 && some < 900, `${some} of 1000`);
    assert.equal(drawBranch(m, 5, { id: 'none' }), null);
  });
}

test('meta: firsts move the Term Pass, notes on firsts only, notebook, best kept', () => {
  const m = missions()[0];
  let s = newSave(42);
  const a = finishRun(s, play(m, 9, [true, true, true, false], { id: m.branches[0].id, after: 1 }));
  s = a.save;
  assert.equal(a.gains.notes, 2 + 3, 'first completion + first achievement');
  assert.deepEqual(a.gains.firsts.sort(), ['branch:' + m.id, 'complete:' + m.id, 'purposeful:' + m.id, 'recovered:' + m.id].sort());
  assert.equal(s.pass.stage, 4);
  assert.equal(s.notebook.length, 1);
  assert.equal(s.missions[m.id]!.best, 75);
  const b = finishRun(s, play(m, 10, [false, false, true, false], { id: 'none' }));
  assert.equal(b.gains.notes, 0, 'no farming: replays earn no notes');
  assert.equal(b.gains.passSteps, 0);
  assert.equal(b.save.missions[m.id]!.best, 75, 'best kept');
  assert.equal(b.save.missions[m.id]!.runs, 2);
  assert.equal(b.save.notebook[0].xp, 25);
});

test('meta: pass claims, shop (outfits, decor, info power-ups), equip, normalize', () => {
  let s = newSave(1);
  s = { ...s, pass: { stage: 6, firsts: [], claimed: [] } };
  s = claimPass(s, 1); s = claimPass(s, 1);
  assert.equal(s.notes, 2, 'a stage claims once');
  s = claimPass(s, 3);
  assert.ok(s.owned.includes('outfit-teal'));
  assert.equal(claimPass(s, 7), s, 'not reached');
  s = { ...s, notes: 10 };
  s = buy(s, 'pu-replay'); s = buy(s, 'pu-replay');
  assert.equal(s.powerups['pu-replay'], 2);
  assert.equal(s.notes, 6);
  s = buy(s, 'decor-library');
  assert.ok(s.owned.includes('decor-library'));
  assert.equal(buy(s, 'decor-library'), s, 'owned once');
  assert.equal(buy({ ...s, notes: 0 }, 'outfit-sand').owned.includes('outfit-sand'), false, 'needs notes');
  s = equip(s, 'outfit-teal');
  assert.equal(s.equipped.outfit, 'outfit-teal');
  assert.equal(equip(s, 'outfit-sand'), s, 'not owned');
  const u = usePowerup(s, 'pu-replay');
  assert.ok(u.ok); assert.equal(u.save.powerups['pu-replay'], 1);
  assert.equal(normalizeSave({ v: 2 }, 5).seedBase, 5);
  assert.equal(normalizeSave(null, 5).v, 1);
  const n2 = normalizeSave(JSON.parse(JSON.stringify(s)), 5);
  assert.deepEqual(n2.owned, s.owned);
  assert.equal(PASS_STAGES, 12);
  assert.notEqual(runSeed(newSave(1)), runSeed({ ...newSave(1), runsStarted: 1 }));
  assert.equal(runSeed(newSave(1), 123), 123);
  assert.deepEqual(shuffleKeyed([1, 2, 3, 4], 'k'), shuffleKeyed([1, 2, 3, 4], 'k'));
  assert.equal(nextStep(startRun(missions()[0], 1), missions()[0]).t, 'challenge');
});

test('C3 variants A/B: seeded per run, both occur, the variant\'s scene and decision replace the base; hints are progressive', () => {
  for (const m of missions()) {
    const c3 = m.challenges[2];
    if (!c3.recovery.variants?.length) continue;
    const seen = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const v = drawVariant(m, seed);
      assert.equal(v, drawVariant(m, seed));
      seen.add(v!);
      const r = { ...startRun(m, seed), variant: v };
      const rec = recoveryOf(r, c3);
      const vv = c3.recovery.variants.find((x) => x.id === v)!;
      assert.deepEqual(rec.scene, vv.scene);
      assert.deepEqual(rec.choice, vv.choice);
    }
    assert.equal(seen.size, 2, `[${m.id}] both variants occur`);
    assert.equal(startRun(m, 1, 0, { variant: 'B' }).variant, 'B');
  }
  assert.deepEqual([0, 1, 2, 3].map(hintLevel), ['none', 'nudge', 'full', 'full']);
});

console.log(`\nquest engine: ${n} tests passed`);
