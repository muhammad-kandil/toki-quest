/* Motion data for the mock. Frames are data: to swap or add a frame, drop the jpg in public/quest/art/scenes/math/,
   run build.py, and edit the lists below. No engine or game code changes.
   frames: head positions (image px, 896x1200) for frames that move a head away from s0-base. Missing entries use the base.
   moves:  a list of steps per motion. f = frame name, dur = cross-fade seconds, hold = pause after (ms),
           steps = footsteps before the fade, cam = camera target and camDur its seconds. Unknown frame names are skipped. */
window.MOTION = {
  frames: {
    's12-sara-walks': { sara: [324, 536], alya: [490, 660] },
    's13-sara-writes-a': { sara: [330, 564] },
    's14-sara-writes-b': { sara: [330, 556], alya: [490, 664] },
    's15-sara-comes-back': { sara: [320, 536] },
    's16-sara-kneels-alya': { sara: [350, 576], alya: [500, 660] },
    's17-alya-gets-it': { sara: [360, 584], alya: [490, 660], shaikha: [680, 690] },
  },
  /* place paintings (public/quest/art/places, rules in its README.md). Percent of the painting. */
  campus: { sheetAt: 470 / 390, bay: [12, 16],   // sheet starts 470 px down at 390 wide; hit area = the whole arch bay
    rooms: { science: [18, 48], english: [30, 46], math: [44, 45], arabic: [57, 45], social: [70, 46], islamic: [82, 48] } },
  door: { at: [50.7, 55], from: 1.05, zoom: 2.6, hold: .7, push: 1.9, fade: .8 },   // seconds: on the corridor for at least 2.2 s before the cross-fade   // push starts at 1.05x centred on the door, then cross-fades into s0-base
  results: 'lesson-end',   // results hero: a state that lines up with s0; card in the top 38%
  recap: { c1: 's5-board', c2: 's9-boards-up', c3: 's4-alya-oops', c4: 's17-alya-gets-it' },   // the frame each challenge is remembered by
  moves: {
    toBoard: [{ f: 's12-sara-walks', steps: 2, cam: 'sara', dur: .6, from: [-22, 0], hold: 120 }, { f: 's13-sara-writes-a', steps: 2, cam: 'teach', dur: .65, from: [-16, 0] }],
    write: [{ f: 's14-sara-writes-b', dur: .5 }],
    toAlya: [{ f: 's15-sara-comes-back', steps: 3, cam: 'sara', dur: .7, from: [18, -8], hold: 150 }, { f: 's16-sara-kneels-alya', steps: 2, cam: 'sara+alya', dur: .65, from: [-14, -22] }],
    gotIt: [{ f: 's17-alya-gets-it', dur: .45 }],
  },
};
