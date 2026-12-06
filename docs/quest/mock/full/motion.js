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
  moves: {
    toBoard: [{ f: 's12-sara-walks', steps: 2, dur: .45, hold: 320 }, { f: 's13-sara-writes-a', dur: .45 }],
    write: [{ f: 's14-sara-writes-b', dur: .5 }],
    toAlya: [{ f: 's15-sara-comes-back', steps: 3, cam: 'sara+alya', camDur: 1.7, dur: 1.1, hold: 250 }, { f: 's16-sara-kneels-alya', dur: .65 }],
    gotIt: [{ f: 's17-alya-gets-it', dur: .45 }],
  },
};
