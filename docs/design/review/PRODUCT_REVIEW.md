# Product review: what we keep, what we judge

**Owner:** Product (Noor) · 29 Nov 2026 · design review, not a build. Inputs: Alef proposal, game package, storyboards; our PRD, metrics, checklist.

Kandil's brief: keep the scenario and content; for game design, graphic design and art, choose what works best. We built Alef's package exactly as written, which was a mistake.

## 1 · Three kinds of material

| | (a) Content: keep as is | (b) Requirements: honour | (c) Design suggestions: our judgement |
|---|---|---|---|
| Story | Ms. Mariam, Ahmed, Sara, Omar and their profiles. The Grade 7 dissolving lesson. All narration and dialogue in EN and AR, word for word. | No fixed-ability labels. Sara is never "low ability". | Art style. Alef's own note says the characters and art are placeholders. |
| Structure | 16 scenarios, 6 random events, 4 endings, their triggers and the B → D → C → A check order; "evidence → decision → tool → consequence" | No unrecoverable state (R06); randomness never judges teaching; coherent evidence per encounter | Pool weights, cooldown tuning and reconvergence pacing |
| Alef tools | The NCLE mapping of scenario to tool | No invented Alef screens, only abstract simulations. Names marked "to be confirmed" need SME sign-off. | The toolkit grid (13 locked "?" tiles), how a tool is revealed, the tool status chip |
| Entry | The title "Every Classroom Has a Story · لكل صفّ حكاية" | Telegram community post → Play. No required external links, codes or tasks on the real platform. | Start screen layout and copy. The QA seed shown on screen. The "0 XP · 0/13" line. |
| Opening / endings | The words of the five opening beats and four endings, plus what carries forward from each ending | Skip on every frame, subtitles always on, sound optional, reduced motion supported | The 40-second timed runtime, the camera moves (the 135% push-in), shot staging, the end card contents and its buttons |
| Progression | Endings are milestones, not wins or losses | No streaks, no energy, no countdowns, no missed-day penalties, no forced sharing. Anti-farming rules. | XP values (30/50/100) and whether XP is shown. Badges. "Cosmetics later". |
| Platform / data | — | Server-side initData check, pseudonymous key, fictional students, UAE PDPL approval, engagement / learning / adoption data kept separate. Tap alternative to every drag, ≥44px targets, full RTL. | — |

## 2 · Where Alef's suggestions conflict with Kandil's asks

**Cosmetics "later" vs Kandil's shop and Term Pass.** Alef defers customisation; Kandil asked for a free Term Pass and a shop of skins, accessories and power-ups bought with earned notes. Ownership is one of his pillars, and a decorated room is a reason to return. *Resolution:* ship both, kept small. Term Pass: one step per finished session, no paid lane, no end date. Shop: 6–8 cosmetics for Ms. Mariam's room and outfit. Notes are earned only; tools, scenarios and endings are never priced. Our PRD §3 ("no shops") and checklist ★ row 1 predate Kandil's 26 Nov decision; I will update them.

**Power-ups.** Rewind, Extra 5 minutes and Teaching assistant change outcomes; bought with notes, they turn notes into advantage, and Rewind skips the consequence step. *Resolution:* each is free once per session, labelled in the notebook. Notes stay cosmetic.

**XP numbers.** Alef's values are illustrative; Kandil says teachers should not return "simply to accumulate points". *Resolution:* XP stays internal, with Alef's anti-farming rules, and drives Term Pass steps. Players see story progress, tools, steps and notes, never an XP total. The end card drops the XP line.

**A 40-second opening for busy teachers.** 40 seconds before the first tap is long on a phone; Khalid, our sceptical veteran, will skip it and miss the three voices that set up the session. *Resolution:* keep every line, but advance beats on tap (auto-advance as fallback), so it runs at reading speed, about 15–25 s. Replays start at OPEN-04.

**The start screen.** The prototype opens on a paragraph, a QA seed, "0 XP · 0/13" and 13 grey "?" tiles: a course catalogue asking for completion before creating curiosity. *Resolution:* open on the classroom at 7:40 with the title and one Play button; seed behind a debug flag; toolkit hidden until the first discovery, then found tools plus a "more to discover" hint, not a wall of locks.

## 3 · Pilot success: three outcomes

| # | Outcome | Target | Design choices that affect it most |
|---|---|---|---|
| 1 | **Wanted return:** second session within 7 days, no nudges (M1) | ≥ 40% | End card's "what carries forward" and END-B follow-up; visible next Term Pass step; the decorated room |
| 2 | **First session holds:** first-time openers reach an ending | ≥ 75%; < 15% leave before first hotspot | Opening pacing, start screen, art readable on a 2:1 strip at 390px |
| 3 | **Practical value:** finishers save ≥ 1 "Try it Monday" card (M4) and can name one tool in interview | ≥ 60% save; ≥ 50% name | Tool reveal at the moment of need, end card, toolkit presentation |

Guardrail (M3b): ≤ 50% of first sessions on the most common path, or the sim has become a quiz.

## 4 · Decisions for Kandil

1. **Term Pass and shop in the pilot?** (A) defer both, as Alef suggests · (B) Term Pass only · (C) Term Pass plus a small cosmetic shop. **Recommend C.**
2. **Power-ups.** (A) bought with notes · (B) free once per session and labelled · (C) cut. **Recommend B.**
3. **XP.** (A) show totals, as Alef suggests · (B) hidden XP drives the Term Pass, and players see only steps and notes. **Recommend B.**
4. **Opening.** (A) the 40-second timed film · (B) tap-advanced beats with the same lines, starting at OPEN-04 on replay · (C) rewritten to 20 seconds. **Recommend B.** C would change the content.
5. **Art and start screen.** (A) polish the current placeholder vector style · (B) commission one distinctive art direction and a new start screen, shown first as a PNG mock for feedback. **Recommend B.** Alef calls its art a placeholder; art is the first source of curiosity.
