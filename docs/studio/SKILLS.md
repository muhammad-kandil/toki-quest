# Skills: what is installed and when each one is used

Updated 2026-12-06. Read this at the start of every session. A skill is used at its gate, not
"when it seems useful". If a skill named here is not visible in your session, say so and stop;
do not imitate it from memory.

## What is installed

| Source | Where | Audited |
|---|---|---|
| Studio skills: `design-arena`, `natural-dialogue`, `reference-recon` | this repo, `.claude/skills/` | written by us |
| **Superpowers** (obra, Anthropic directory, partner tier) | Kandil's account | directory-reviewed |
| **Design** (Anthropic) | Kandil's account | read 2026-12-06: safe |
| **audit-suite** (community) | Kandil's account | read 2026-12-06: safe except one skill, see rules |
| **hzblj-skills** "React engineers' skills" (community) | Kandil's account | read 2026-12-06: safe with rules below |
| Built in: `frontend-design`, `dataviz`, `video-making`, `docs`, browser skills | Claude | n/a |

Account plugins load when a session STARTS. A session opened before the install will not see them.

## Which skill at which gate

| Gate | Skill | Used for | Output |
|---|---|---|---|
| 1 Vision | `superpowers:brainstorming` | any new feature, screen or change of behaviour, before design | options and questions |
| 1 Vision | `reference-recon` | how a reference game achieves an effect | `docs/studio/recon/` note with sources |
| 1 Vision | `design-arena` | choosing between designs: run it BEFORE building, never after | six candidates, a judged winner, what was rejected and why |
| 2 Mock | `frontend-design` | campus, cards, decision screens | the mock |
| 2 Mock | `audit-suite:web-animation-design`, `hzblj-skills:gsap-timelines`, `hzblj-skills:ui-motion`, `hzblj-skills:css-animations` | easing, durations, sequencing, enter and exit, reduced motion | motion written to MOTION_SPEC values |
| 2 Mock | `natural-dialogue` | every team-written line, English and Arabic | reviewed lines; Alef's wording untouched |
| 2 Mock | `design:ux-copy` | buttons, labels, card titles, empty states | reviewed copy |
| 3 Build | `superpowers:writing-plans` | the plan for the build, signed by the directors before code | `docs/quest/plans/` |
| 3 Build | `superpowers:using-git-worktrees` | isolating the build from the mock | a worktree |
| 3 Build | `superpowers:test-driven-development` | every feature and every bug fix: failing test first | tests in `tools/quest/` |
| 3 Build | `superpowers:subagent-driven-development` or `executing-plans` | carrying out the plan | commits per task |
| 3 Build | `hzblj-skills:gsap-performance`, `hzblj-skills:gsap-react`, `audit-suite:vercel-react-best-practices` | motion and React inside `src/quest/` | transform and opacity only, cleanup on unmount |
| any | `superpowers:systematic-debugging` | every bug, failed test or "could not reproduce": root cause before any fix | cause, evidence, then the fix |
| any | `superpowers:verification-before-completion` | before every "fixed", "done" or "passes" | the command or screenshot that proves it, per item |
| 4 Playtest | `design:design-critique` | each decision screen and result card, from screenshots | findings by severity |
| 4 Playtest | `audit-suite:audit-as-ux-eng`, `audit-suite:make-interfaces-feel-better` | does it feel like running a class, or filling a form | findings |
| 5 QA | `design:accessibility-review`, `audit-suite:audit-as-a11y-eng` | contrast, tap targets of 44 px, captions, reduced motion, screen reader names | WCAG 2.1 AA findings |
| 5 QA | `audit-suite:audit-as-perf-eng`, `audit-suite:audit-as-prod-readiness` | load on a slow phone, memory over a ten-minute session, Telegram webview | findings |
| 5 QA | `superpowers:requesting-code-review` then `receiving-code-review` | before anything merges to `main` | review and responses |
| 6 Ship | `superpowers:finishing-a-development-branch` | merge decision | merged or parked, stated |
| Launch | `video-making`, `design:ux-copy` | trailer and announcement | assets |

## Rules

1. **Order.** Process skills first (brainstorming, systematic-debugging), then craft skills. `using-superpowers` loads first in every session.
2. **Directors still decide.** A skill produces options and findings. The game designer and art director sign design changes, recorded in the vision doc with who decided and what was rejected.
3. **Evidence.** No claim of fixed, passing or done without the proof named next to it. A script passing is not proof that a screen looks right: someone looks at the screenshot.
4. **Alef's content is outside every skill.** No skill rewrites Alef's wording, options, answers or scoring.
5. **Do not use `audit-suite:web-design-guidelines`.** It downloads its rules from an outside page at run time and follows them. Use `design:accessibility-review` and `audit-suite:emil-design-engineering`, which are fixed text.
6. **hzblj-skills: use the motion skills only.** Do not use its agents (they edit files and run on the most expensive models, against our model plan). Do not apply its code-style skills (`type-safety`, `functions`, `project`, `tailwind`, `atomic-design`) to this repo; our conventions stand. Never run anything in its `scripts/` folder.
7. **Design plugin connectors** (Slack, Figma, Notion and others) stay disconnected.
8. **New skills.** Only from Anthropic's directory. After install and before first use, read what it shipped: hooks, servers, scripts, anything fetched at run time. Record the result in the table above.
9. **Zero money.** A skill that needs a paid service or sends our art to an outside service is not used (SpriteCook, Icons8 and Remotion were rejected for this).

## Where this would have changed today (2026-12-06)

- The first mock was built before `design-arena` ran. C1, C3 and the result cards still read as forms.
- Twelve overlaps of bubbles, tags and board text on faces were reported as fixed by script and found by eye afterwards.
- Two faults were left as "could not reproduce": the clipboard write in the artifact viewer and the mismatched English frame E-036.

## Added 2026-12-06: GreenSock's official GSAP skills (approved exception)
Kandil approved one exception to "Anthropic's directory only": the eight official GSAP skills from GreenSock, the maker of the animation library the game uses (github.com/greensock/gsap-skills, MIT, commit aed9cfd).
Audit before adding: the skills are only SKILL.md text; there are no scripts or hooks, no hidden characters, and no instructions to fetch or run anything. The repo's demo examples were not copied.
Vendored into `.claude/skills/gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-utils, gsap-react, gsap-performance, gsap-frameworks`.
Use them at the Build gate for any GSAP motion (cuts, pops, wipes, handwriting reveals, SplitText). Where they overlap with the hzblj motion skills, GreenSock's own guidance wins.
