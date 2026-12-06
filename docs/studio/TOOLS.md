# Tools (zero-money stack)

| Need | Tool | Notes |
|---|---|---|
| Painted art | Gemini app, free (Nano Banana 2) | On Kandil's laptop, signed in. Method in `docs/STATE.md`. |
| Motion | GSAP + the scene engine in `src/quest/scene/` | Camera moves, masked state changes, bubbles. |
| Trailers / launch videos | HyperFrames (HeyGen, open source) | Official Claude plugin. Use for the community launch post. |
| Picking between designs | Arena skill | Many variants, tournament to pick. Audit before install. |
| Natural dialogue | Humanizer skill | Audit before install. |
| Learning from the best apps | Replica skill, recon stage only (`Jakeschincariol/replica-skill`, MIT) | Study how reference games handle onboarding, pacing, choices and rewards. Learn patterns; never clone designs, art or text. Runs Python tools: audit before install. |
| Sound | Freesound (CC0), recorded voices | Keep a credits file. |
| Hosting / saves | GitHub Pages, Supabase free (ref `pebnwvwagmokhsfymhzh`) | Kandil pastes any keys himself. |

**Paid options Kandil declined for now** (do not propose unless he asks): Google AI Plus ($4.99/mo, image-to-video in
the Gemini app), Gemini API billing, OpenArt or Higgsfield connectors (image-to-video inside Claude), Rive.

**Skill safety:** downloaded skills can hide malicious instructions or scripts. The pipeline-engineer reads every
file before install and refuses anything that runs scripts, calls the network or carries hidden instructions.

## Installed studio skills (`.claude/skills/`)
Written by the studio, text only, no scripts or downloads:
- `design-arena`: several different candidates, judged in rounds, one winner. Use before any mock.
- `natural-dialogue`: makes team-written lines sound like real people, EN and AR.
- `reference-recon`: studies a reference game for patterns under a clean-room rule.

The public originals (Arena, Humanizer, Replica) were **not** installed: they come from authors we
can't vouch for and could not be read in full from the build environment. Kandil can install them
himself if he wants the originals. HyperFrames (official plugin) is added from the Plugins page when
we make a trailer.


Skills are tracked in `docs/studio/SKILLS.md` (installed plugins, gate-by-gate use, safety rules). That file supersedes the skill rows in the table above.
