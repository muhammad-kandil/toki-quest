# Game design review: "Every Classroom Has a Story"

Yousef, Senior Game Designer · 29 Nov 2026 · build `fab251b` · for team discussion.
Scenarios, lines and the evidence → decision → tool → consequence rule stay as Alef wrote them. Presentation, pacing, feedback, flow, rewards and meta-game are open.

## 1. Playtest diary

I played 4 sessions at 390×844 (seeds 32, 41029, 98114) with three choice styles: first option, last option, and supportive. A scripted player did the tapping. I timed each session with an adult reading model: 200 wpm, 1.2 s per tap, 2 s per puzzle placement. I also ran 2,000 seeds × 2 sessions headless. Screenshots are in `play/`.

| Session | Path | Taps | Words | Time |
|---|---|---|---|---|
| s32 #1 | L01 → L04 → R04 → F05 → F03 → E02 → E05 → END-D | 111 | ~2,800 | **16.8 min** |
| s41029 #1 | L01 → L02 → F03 → E02 → E03 → E05 → END-D | 110 | ~2,600 | **15.9 min** |
| s98114 #1 | L01 → L05 → F03 → E01 → E04 → E05 → END-B | 112 | ~2,300 | **14.4 min** |
| s98114 #2 | L01 → L03 → F06 → F01 → F02 → R06 → E05 → END-B | 111 | ~2,200 | **13.9 min** |

A skimming teacher still needs about 10 min. The target is 5–8.

Timeline of s32:
- **0:00–1:30**: the opening, 5 beats you tap through. The art fills the top quarter of the screen; the rest is empty (`02`).
- **1:30–7:10**: the L01 hub. Six hotspots, each with 3 clues and a decision, plus an 8-card planning puzzle. **This one scenario is longer than the whole target session.** The puzzle is the low point: 16 taps sorting generic cards with nothing at stake for any student (`06`).
- **7:10–14:00**: five scenarios at 1.3–1.7 min each. Each opens with a "Start Playing" card that does nothing (`07`), then you hunt for the one live "?" among six hotspots.
- **14:00–16:50**: E05, the ending film, then an end card 2,460 px long (`11`).

Moments:
- **Delight.** Sara's three clues join up into "'Gone' means 'can't see it'", and the beat closes on *Try it Monday* (`05`). Also the old lab notebook behind the atlas, but only the first time; session 2 shows the same note.
- **Confusion.**
  - Mid-lesson scenarios still say "Before the bell" and "Five minutes before we begin" (`09`).
  - Time Squeeze arrives through the *laptop*.
  - The counter shows "2 of 1 clues" and "look at 0 more" (`08`).
  - The chip says "looked into" while a follow-up is still waiting.
- **Friction.** The choices stay greyed out until every clue is open. Investigating becomes a checklist, not a judgement.
- **Boredom.** Session 2 has no "next morning". Sara repeats "I still don't really get yesterday's lesson" right after an ending that said "Tomorrow's lesson is already different". The hub replays in full (5.3 min).

## 2. Alef's package as game design

**Right**
- **A persistent classroom.** Student states, open needs and cooldowns carry across sessions. This is the best retention asset in the design.
- **Evidence profiles drawn per encounter.** The same Ahmed needs different things on different days.
- **State-based endings, none of them a loss.** END-B feeds the next session.
- **Honest guardrails.** No streaks, energy, countdowns or forced sharing; Skip on every frame; subtitles always on.
- ***Try it Monday*** puts practical value inside the reward.

**Wrong or weak on mobile**
1. **A 40-s opening before the first tap** (~1.5 min at reading pace).
2. **Sessions of 4–11 scenarios** (mean 7.2): about 12 decisions and ~2,500 words, 2–3× the target. L01 alone takes 5.5 min.
3. **Consequences are paragraphs in the dock.** The classroom barely moves; a ring turns green.
4. **Endings collapse.** "Always first option" ends on END-D 95 % of the time; "always last" ends on END-B 99 % of the time. With random choices, END-A and END-C appear about 3 % each. The player can't see what produces an ending.
5. **Randomness the player can't feel.** Profiles vary, but nothing says "Ahmed is different today", so variety reads as inconsistency.
6. **Discovery that doesn't land.** A new tool is a card under the outcome text, with a "?" icon and a "To be confirmed by Alef" chip.
7. **XP means nothing.** "+490 XP" is the headline of the end card, yet nothing uses XP. The small print even says it is not a score.
8. **The campus is just a menu** (`12`).
   - The store sells Toki outfits, and Toki is not in this game.
   - The profile reads "Grade 7 · Math"; the lesson is science.
   - "Extra 5 minutes" and the other power-ups belong to a timed game, and this one has no timer.
   - The Term Pass gives out NCLE tools, which breaks Alef's rule that tools come from play.
9. **Phases meant to be invisible are on a progress rail on every screen.**

## 3. The core feeling

**"I noticed something about a student that others would miss, I acted on it, and tomorrow they were different because of me."**

## 4. Top 10 improvements

None of these changes a scenario or a line.

| # | Problem → proposal | Effort | Content? |
|---|---|---|---|
| 1 | **First 60 seconds.** → Auto-play the opening at storyboard timing (tapping speeds it up, it is never required). Put large subtitles in the empty lower screen. Land on *one* pulsing student, Ahmed; the rest of the room lights up after the first decision. A new player sees only "Start a new lesson": no Continue, seed field or locked medals. | S | No: same lines, new timing |
| 2 | **Session length 5–8 min.** → (a) The hub shows the three students plus *one* rotating object per session. The planning puzzle becomes optional "after the bell", not a gate. (b) Arc 1 / 2 / 1 + E05 instead of 1 / 3 / 2. (c) Cut the "Start Playing" interstitial. (d) Pre-select the scenario's live hotspot with its title as a speech bubble. Target: ≤ 8 min under the same timing model. | M | Selection and pacing only |
| 3 | **Consequences visible in the room.** → Each outcome plays a 1–2 s beat in the scene before the text: the student's pose changes, the headline appears as a bubble over them, and the arrows animate into their ring. Classmates react (Omar glances over when Ahmed explains). Needs 4 poses per student. | M | No |
| 4 | **Evidence as detective play.** → Unlock the choices after the *first* clue: "Decide now, or look closer". The notebook records "decided after 1 of 3". A clue that contradicts the first impression flips with its own sting. Surface the drawn profile ("Ahmed seems different from last time") so randomness reads as character. | M | No |
| 5 | **The tool "aha".** → Give it its own beat: the scene dims, the tool rises into Ms. Mariam's hands, success haptic, chime, a real icon, and *Try it Monday* as the hero line. Hide the SME status chips from players. | S | No |
| 6 | **Endings and replay.** → End card order: the ending; then **each student before → after**; then one tool (the rest collapsed); then "Endings found 1/4" with silhouettes and a one-line UI hint per ending. Keep Alef's check order, but always offer the other eligible endings as "also today". Keep "Replay: same classroom, other decisions". Shrink XP to small print. | S | No: hints are UI strings |
| 7 | **A reason to return.** → A 10-s "Next morning" cold open: yesterday's plan pinned on the board, carried-over rings, the open need pulsing. Students with nothing new are skipped. End on a state-driven teaser ("Tomorrow: Omar has something to show you"). | M | Uses existing follow-ups |
| 8 | **Meta-progression.** → **The notebook is the spine**: a page per student (evidence, profiles seen 2/4, arc across sessions), plus tools, endings and secrets. **Term Pass: keep, reshape.** Stages move on meaningful firsts (a new profile, ending or tool, "tried it Monday"), not one per lesson; take NCLE tools out of it. **Store: keep, cut.** Keep only classroom decor and Ms. Mariam's outfits, visible in every session. Cut the power-ups (Extra 5 min and Rewind contradict untimed play where you own your choices) and the Toki items. Campus pins show something live. | M–L | No |
| 9 | **Sound and haptics.** → `Telegram.WebApp.HapticFeedback`: light impact on hotspot and clue flip, `selectionChanged` on placements, `success` on a tool and an ending, never `error`. None exist in the teacher game today. Reuse `sfx`; room chatter tracks class energy. Never the only carrier of information. | S | No |
| 10 | **Accessibility and reading load.** → At most ~60 words per screen; outcome text in two lines with "more"; body text ≥ 16 px; object hotspots ≥ 44 px (now 42). Fix the framing and counter bugs from §1 and the Grade 7 · Math label. Keep tap alternatives to drag, reduced-motion stills and RTL UI with unmirrored art. Time Arabic separately (expect about +15 %). | S | No |

## 5. From the storyboards and prototype

**Don't copy**
- **The 2:1 frame plus subtitle tray as the screen layout.** It leaves 60–70 % of the phone empty (`02`, `03`, `10`).
- **A fixed 40-s film as a gate.** Keep the beats and lines; change the pacing.
- **The prototype start screen.** "Continue" is the primary button for a new player, the seed field and disclaimer sit above the fold, and a 13-medal locked grid turns curiosity into a chore list.
- **The end card hierarchy** (XP → tools → path → students). Invert it.
- **The visible phase rail and SME chips.**

**Keep**
- The evidence-first rule; the narrator's voice; behaviour instead of labels.
- State-based endings with no losses, and END-B feeding tomorrow.
- Skip on every frame, subtitles always on, no words in the art.
- Seeded same-session replay; *Try it Monday*; the bookshelf secret, rotating what it hides.
- No streaks, energy, countdowns or penalties.

## 6. Next 3 things to build

1. **"The 7-minute lesson"** (#1, #2, #10 fixes). Done when this bot replay is ≤ 8 min read-all and ≤ 70 taps, and the first decision comes ≤ 30 s after launch. ~1 sprint.
2. **"The class reacts"** (#3, #5, #6, #9). This is where delight comes from: the consequence is felt, not read. 1–2 sprints, plus 12 pose sprites.
3. **"Next morning"** (#7, plus the notebook and endings from #8), then reshape the Term Pass and store around the notebook. About 2 sprints.

**Decisions for Kandil:** the arc change, the rotating hub and the optional puzzle (#2), and the store and power-up cuts (#8). These are the only items that change *what* a teacher sees, not just how it is shown.
