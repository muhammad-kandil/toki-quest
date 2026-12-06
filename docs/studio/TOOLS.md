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
