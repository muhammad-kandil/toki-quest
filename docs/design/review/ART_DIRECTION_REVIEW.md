# Art direction review: "Every Classroom Has a Story"

*Layla, acting art director · 29 Nov 2026 · build `fab251b`, seed 32, 390×844 @2x, EN + AR*

The scenario and content stay as they are. This review covers only the look, the UI and the motion. Screens from the live build are in `current/`. The three direction mocks are in `directions/`.

## 1. What we shipped

| | |
|---|---|
| ![start](current/01-start.png) | ![hub](current/03-hub.png) |
| ![film](current/02-film-b.png) | ![campus](current/09-campus.png) |

**We shipped Alef's placeholders as final art.** The footer of the opening storyboard says: *"Characters and art are placeholders for art production."* We traced those frames, and the start screen too, as if they were the final look.

**What works**
- The palette is disciplined: indigo, teal for good, orange for "look here".
- The type pairs read well in both languages: Baloo 2 with Inter, and Baloo Bhaijaan 2 with Plex Arabic. The Arabic mirrors cleanly (`13-hub-ar`).
- The storyboards' accessibility rules are right: Skip on every frame, subtitles always on, stills under reduced motion, and no words in the art.
- The bottom sheet, the evidence-card flip and the outcome card all work. Tap targets are a good size.

**What's generic, cheap or wrong**
1. **There's nothing to read in the students,** and reading them is the core verb. Ahmed and Sara have blank faces, and Omar has one dot for an eye. The narration's cues ("notebook out", "looks back toward the corridor") are never drawn.
2. **The staging is wrong.** The students face the camera with the board behind them. Ms. Mariam is a faceless 30 px capsule in a *purple* abaya, which makes the brand colour a costume; the UAE norm is black. The grey "ghost" back rows read as empty seats.
3. **The 2:1 strip wastes the phone.** In the film, two-thirds of the screen is empty indigo (`02-film-b`). On the hub, the bottom 40% is empty.
4. **The chrome buries the art.** Each target stacks a ring, a halo, a "?" badge and a label, all sitting on the faces. Then six chips repeat the same six targets.
5. **We have three visual worlds:**
   - a lilac flat classroom
   - sand UI cards
   - a mint toy-town campus with pitched-roof suburban houses and Unicode glyph icons (✎ ⌂ ✉ ◆)
6. **Readability bugs:**
   - Evidence cards cut text mid-sentence (`04-investigate`).
   - Skip overlaps the bookshelf.
   - On the toolkit, the back button overlaps the title.
   - In RTL the back chevron points the wrong way.
7. **The motion is a camera on a static diagram.** No character ever moves. END-D ("the next morning… different activities") is the same room with the board swapped, so all endings look alike.
8. **The tone is wrong for adult teachers.** It reads like a compliance e-learning module crossed with a kids' app.

**Flags outside art (not changed here):**
- The campus says **"Grade 7 · Math"**, but the lesson is science.
- The end card showed **+0 XP**. That may be a side effect of the state I injected, so please verify it.

## 2. Three directions

All three mocks show the L01 hub with the same fixed copy. They share the UI fixes that apply whatever the art:
- The scene gets about 45% of the height.
- Markers sit beside heads, not on them.
- The chips become **student rows that show the visible cue** (taken from the storyboard's OPEN-02 action lines).

### A · Flat, Finished (baseline: keep the current direction, improved)

![A](directions/a-flat-finished.png)

- **Idea.** Redraw the in-house SVG classroom:
  - a 3/4 view, with the students angled toward the board
  - faces with brows and mouths for readable moods
  - each student's colour as an accent only
  - a UAE skyline and palm, and morning light
  - Mariam in a black abaya, indigo shayla and teal Alef lanyard
- **References.** Headspace and Duolingo's flat cast, and Kurzgesagt-style light on flat shapes.
- **Palette and type.** The current tokens, plus cream #F7EFE2, sand #E6D5B8 and wood #C8925A. Baloo 2 / Inter.
- **Production.** Redraw `ClassScene.tsx` and keep the camera system. The endings get new pose stagings.
- **Cost.** 5–7 designer days, about 25 KB of SVG, no iOS 12 risk.
- **Risk.** It's still "clip-art competent". Expression is limited by how many poses we draw, and it falls short of "what's best".

### B · Painted Storybook

![B](directions/b-painted-storybook.png)
*The plate is a stand-in: an existing Gemini still from the coach game (`public/art/scenes/L1.jpg`). Production would paint Ms. Mariam's room with a locked cast.*

- **Idea.** A painted plate carries the light, the faces and the body language of a real Emirati classroom. The UI becomes a calm "teacher's notebook", with a serif for Mariam's inner voice.
- **References.** *Florence*, *Old Man's Journey*, *Behind the Frame*, Ghibli backgrounds, and picture-book painting.
- **Palette.** Paper #FBF6EC, with indigo as ink, teal for "found" and orange for markers. Warm amber light comes from the plates.
- **Type.** Lora for narrative and names, with Inter for UI. Arabic: Noto Naskh with IBM Plex Sans Arabic.
- **Characters.** Semi-realistic, in UAE public-school uniforms. It's the register the coach game already ships, so the Toki products stay consistent.
- **Production.** Stills from the Gemini app, the way commit `3e9db2d` already made our map and scenes.
  1. Write a cast sheet first.
  2. Shot list:
     - 1 hub plate
     - 5 opening beats (2 are crops)
     - 4 endings
     - 12 student portraits (3 students × 4 moods, as edits of one base)
     - 3 Mariam portraits
  3. The board stays an SVG overlay, so its content can swap and no words go into the art.
  4. Hotspots map to plate coordinates through the existing `SCENE_SPOTS`.
  5. Motion uses the existing camera transforms (Ken Burns) plus crossfades.
- **Cost.**
  - About 25 JPEGs at 780 px and q75, roughly 80–130 KB each. No WebP, because iOS 12 lacks it.
  - About 2.5 MB in total, lazy-loaded; about 130 KB before the first plate shows.
  - 4–6 art-director days and 2 developer days.
- **Risks:**
  - **Cast drift** between images. We mitigate it with the cast sheet, one thread per character, edit-in-place moods, and a reject log.
  - AI tells: hands, garbled text.
  - A busy plate hurts legibility, so we'd ask for few extras and shallow depth of field.
  - Characters can't animate beyond pans.
  - Alef must approve AI-assisted art.

### C · Faces First

![C](directions/c-faces-first.png)

- **Idea.** Put the students themselves at the centre, not the room. Three tall character cards, each with the student's last line and cue, as Rive rigs that breathe, blink and change mood when evidence lands. The room recedes to line art.
- **References.** Duolingo's characters and Stories, and visual-novel cast lineups.
- **Palette and type.** Indigo stage, each student's colour as their card. Baloo 2 / Inter.
- **Production.** Rive rigs, with SVG stills as the fallback. The cinematics become character animation.
- **Cost.** The Rive runtime adds a few hundred KB, including WebAssembly; it's plausible on iOS 12 but must be tested. A rigger is needed for 10–15 days, outside our team.
- **Risks.**
  - It reads **juvenile** for adult professionals.
  - It weakens "look around the room", because the objects become buttons.
  - It's the costliest option to change later.

*Dropped: an isometric diorama. At phone scale the faces are too small to read.*

## 3. Recommendation: B, with A's UI fixes

1. **It serves the mechanic.** Expression and body language *are* the evidence, and paint carries them in a single still.
2. **It fits the audience.** It's adult, warm and culturally specific: the "what's best" Kandil asked for.
3. **It's proven in our repo.** We have the same pipeline, the same register and the same file sizes in the coach game, at no licence cost.
4. **It's cheap to change.** Plates are data, and the hotspot, camera and cinematic code stays.

**Ship regardless of direction:**
- a taller scene
- markers off faces
- cue rows
- one illustrated icon set
- a campus painted like the classroom
- the truncation and overlap fixes

**Fallback.** If the cast can't stay consistent across 4 test images within 2 days, we fall back to A, not C.

### What NOT to copy from Alef's prototype and storyboards
- **The placeholder figures and room.** They were labelled as placeholders.
- **The 2:1 letterbox.** It was drawn for a desktop sheet, not a held-upright phone.
- **The start screen's web-form layout.** That's the purple header bar, the QA seed and disclaimer above the fold, and the "?/Locked" ribbon grid. It reads as an admin page.
- **Brand colour as costume.** Student colours go on accents, not whole bodies.
- **Students with their backs to the board.**

### What IS worth keeping
- The beat structure and timings, and endings chosen by priority.
- Skip, subtitles, reduced-motion stills, and sound that's optional.
- **No words in the art.**
- The three-student cast with a colour each, and the board as the story device.
- The single classroom as home, and the Alef indigo, teal and orange.
