# Alef Classroom Quest
## Telegram Mini App Game Concept — The First 10 Minutes

### Game overview

- **Mission 01:** The Purposeful Launch
- **Audience:** Teachers
- **Grade:** 7 Mathematics
- **Topic:** Solving One-Step Linear Equations
- **Instructional model:** Launch
- **Challenges:** 4
- **Maximum reward:** 100 XP

The player assumes the role of Ms. Sara, a Grade 7 mathematics teacher. Students have different levels of prerequisite understanding, and the class is about to begin. The mission is to prepare students for meaningful learning by making four instructional decisions during the first ten minutes of class.

Rather than simply answering questions about Alef, teachers experience simulated consequences of their instructional choices.

## Game interface

A mobile-first Telegram Mini App with an illustrated classroom, teacher, students, and interactive whiteboard. Use Alef-inspired purple (#4b2e83), teal (#008c8a), light purple (#f2eefa), and light blue (#e9f1fc).

The interface includes:
- Mission title and challenge number (1–4).
- Simulated classroom clock, counting through the ten-minute instructional sequence.
- Mission progress bar and accumulated XP.
- Classroom illustration that changes with the scenario.
- Interactive question area, confirmation button, and consequence feedback.
- Final mission results and replay button.

## Challenge 1 — The Bell Has Rung

**Time:** 0–2 minutes | **Interaction:** Multiple choice | **Reward:** 25 XP

Students open their devices. What is your first move?

A. Ask students to complete the assigned activity.
B. Share the learning intention and success criteria using Present Mode.
C. Ask students to practice independently in Pathways.
D. Begin explaining how to solve equations.

**Correct answer:** B.

**Effective decision:** Students understand the learning purpose and success criteria.

**Less effective decision:** Some students may start working without understanding the learning purpose.

**Recovery:** Clarify the learning intention before continuing. The next screen can acknowledge that the teacher needed to refocus the class.

## Challenge 2 — Build the Learning Sequence

**Time:** 2–5 minutes | **Interaction:** Drag and drop | **Reward:** 25 XP

Ms. Sara wants to check students' understanding of inverse operations before introducing the new concept. Arrange the following cards in the most appropriate sequence.

### Shuffled cards
- Discuss students' reasoning and responses.
- Present a prerequisite problem using Present Mode.
- Identify gaps in prerequisite knowledge.
- Give students time to think and respond.

### Correct sequence
1. Present a prerequisite problem using Present Mode.
2. Give students time to think and respond.
3. Discuss students' reasoning and responses.
4. Identify gaps in prerequisite knowledge.

**Effective decision:** You have collected useful evidence of prerequisite understanding.

**Less effective decision:** The sequence may make it harder to interpret students' understanding.

**Recovery:** Present, think and respond, discuss, then identify gaps.

**Interaction design:** Drag cards to reorder them; provide up/down buttons as an accessible mobile alternative.

## Challenge 3 — Uncover the Misconception

**Time:** 5–7 minutes | **Interaction:** Drop-down menus | **Reward:** 25 XP

The classroom whiteboard displays `x + 5 = 12`. A student says the answer is 17. Another says 7 but cannot explain why.

Complete the statement:

Ms. Sara should use **[select instructional strategy]** to encourage students to **[select learning response]** before proceeding with the new concept.

| First drop-down | Second drop-down |
|---|---|
| Direct correction | Memorize the answer |
| Targeted questioning | Complete more questions |
| Independent practice | Explain their mathematical reasoning |

**Correct answer:** Targeted questioning → Explain their mathematical reasoning.

**Effective decision:** Students explain their thinking, helping reveal the misconception.

**Less effective decision:** Correcting an answer alone may hide the misconception.

**Recovery:** Ask students to explain the reasoning behind their answers.

## Challenge 4 — Every Student Matters

**Time:** 7–10 minutes | **Interaction:** Matching | **Reward:** 25 XP

Based on the classroom discussion, Ms. Sara identifies three groups of students. Match each group with the most appropriate instructional response.

| Student group | Correct instructional response |
|---|---|
| Group 1 — Struggling with inverse operations | Targeted prerequisite support through Alef Pathways |
| Group 2 — Demonstrating expected prerequisite understanding | Proceed with the planned NCLE activity |
| Group 3 — Ready for greater challenge | Plan appropriate enrichment through Alef Pathways |

Present the response cards in shuffled order. Players can match by tapping a group and a response, dragging cards, or using selection menus.

**Effective decision:** You have planned support, core learning, and enrichment based on readiness.

**Less effective decision:** The planned response may not fully address different learning needs.

**Recovery:** Match prerequisite support, core learning, and enrichment to students' demonstrated readiness while maintaining the intended learning outcome.

## Scoring and mission results

- Each correct challenge earns 25 XP; maximum score is 100 XP.
- The illustrative prototype starts with a simulated readiness meter of 40%. A correct response adds 15 percentage points; an incorrect response adds 3 percentage points to represent the scripted recovery feedback.
- A score of 75 XP or higher earns the title **Purposeful Launch**; lower scores receive **Developing Practice**.
- Display a summary of each challenge, feedback, total XP, and a replay option.

The readiness meter is a fictional game mechanic, not actual student assessment data or a validated measure of teaching effectiveness. The clock represents classroom time rather than a real countdown.

## Non-linear gameplay and branching scenarios

Instead of merely advancing from question to question, the production game could adapt to teachers' decisions and offer recovery challenges.

```mermaid
flowchart TD
    A[Challenge 1: How do you begin the class?] --> B{Instructional decision}
    B -->|Effective| C[Students understand the learning purpose]
    B -->|Less effective| D[Students begin without a clear purpose]
    D --> E[Recovery challenge: Refocus the students]
    C --> F[Challenge 2: Activate prior knowledge]
    E --> F
    F --> G{Classroom evidence}
    G --> H[Misconception scenario A: Inverse operations]
    G --> I[Misconception scenario B: Mathematical reasoning]
    H --> J[Challenge 3: Uncover the misconception]
    I --> J
    J --> K[Challenge 4: Match responses to learning needs]
    K --> L[Mission results and reflection]
```

The initial prototype uses a fixed four-challenge sequence with decision-dependent feedback and a changed introduction to Challenge 2. Full branching and interactive recovery challenges are proposed production enhancements, not implemented features.

## Additional game mechanics

| Mechanic | Purpose |
|---|---|
| Experience points (XP) | Reward effective instructional decisions. |
| Classroom readiness meter | Visualize the simulated impact of decisions. |
| Recovery challenges | Allow teachers to learn from mistakes. |
| Random classroom events | Make each attempt slightly different. |
| Hidden bonus challenges | Reward exploration and effective decisions. |
| Achievement badges | Recognize demonstrated instructional practices. |
| Replay mission | Encourage teachers to explore alternative decisions. |
| Leaderboard | Encourage friendly competition within the Alef community. |

## Expansion into a larger Telegram game

| Mission | Focus |
|---|---|
| 1 — The Purposeful Launch | The first 10 minutes of class |
| 2 — The Engaged Classroom | Facilitate & Synthesize |
| 3 — Beyond the Activity | Extend & Assess |
| 4 — Every Learner's Path | Personalized learning with Alef Pathways |

## Key pedagogical message

A purposeful Launch goes beyond introducing a new concept. It enables teachers to establish learning expectations, activate prior knowledge, uncover misconceptions, and make informed instructional decisions that support different learning needs.

## Implementation notes

This Markdown document describes the game concept, question content, answer key, interface, scoring, feedback, and proposed branching logic. It is not an executable game or a deployed Telegram Mini App. A production implementation would require a mobile web interface hosted over HTTPS, Telegram bot/Mini App configuration, touch-friendly interactions, and (if desired) a backend for persistent scores, achievements, leaderboards, and branching events. The illustrative scoring and readiness mechanics should be reviewed before production use.


# Cinematic storyboard — Mission 01

The following twelve frames translate the mission into a mobile-first cinematic experience. The storyboard images are concept references, not final UI specifications. Use the question wording and scoring rules above as the source of truth: the illustrations show alternate wording and inconsistent XP values. All four challenges should award 25 XP each, and readiness is a fictional indicator only.

## Storyboard 1 — Entering the classroom and activating prior knowledge

![Storyboard 1 — Frames 1–6](alef_classroom_quest_storyboard.png)

| Frame | Camera and action | Interface and player interaction | Audio and transition |
|---|---|---|---|
| 1. The first 10 minutes | Wide establishing shot; Ms. Sara enters a modern UAE Grade 7 classroom. Students open devices. | Mission title, 0 XP, ten simulated minutes remaining, Start Mission button. | School bell, quiet classroom ambience; push toward the board. |
| 2. Set the purpose | Medium shot of Ms. Sara beside the digital board. | Four-option MCQ from Challenge 1; tap and confirm. | Soft tap sound; cut to student reactions. |
| 3. Consequence | Close shots of students reacting to the chosen instructional move. | Correct choice: +25 XP and clear learning purpose. Incorrect choice: students appear uncertain; offer recovery. | Gentle reward chime or neutral feedback cue; dissolve into next challenge. |
| 4. Activate prior knowledge | Over-the-shoulder or overhead classroom view. | Four shuffled draggable cards; accessible reorder controls and confirmation. | Card movement sounds; transition to student responses. |
| 5. Evidence emerges | Close-ups of student mini-whiteboards and expressions. | Display sample responses: x + 5 = 12; x = 7, x = 17, or uncertainty. | Classroom discussion ambience; pause for interpretation. |
| 6. Branching path | Close shot of teacher considering evidence; branching map overlay. | Route determined by classroom evidence and earlier choices. Address misconceptions or investigate reasoning before matching responses. | Subtle route-selection cue; transition into the relevant scenario. |

## Storyboard 2 — Responding to evidence and planning differentiated learning

![Storyboard 2 — Frames 7–12](alef_classroom_quest_mission_complete.png)

| Frame | Camera and action | Interface and player interaction | Audio and transition |
|---|---|---|---|
| 7. Uncover the misconception | Teacher observes conflicting student answers. | Two actual drop-down menus from Challenge 3; select targeted questioning and explain mathematical reasoning. | Quiet classroom ambience; cut to discussion. |
| 8. Reveal the thinking | Shot/reverse shot between teacher and students. | Student dialogue: “I added 5 instead of subtracting 5.” Correct response earns 25 XP. | Short dialogue, reward chime; cut to board. |
| 9. Instructional move | Teacher briefly models subtracting 5 from both sides. | Feedback: misconception identified; show x = 7. | Soft confirmation cue; transition to group view. |
| 10. Match the response | Over-the-shoulder view with three student-group tiles. | Tap a group then a response to connect them; shuffle responses. Confirm all three matches for 25 XP. | Connection sound for each match; feedback after submission. |
| 11. Different paths, shared progress | Split-screen preview of prerequisite support, core learning, and enrichment. | Display the planned next instructional steps and updated simulated readiness. | Calm music; fade to mission results. |
| 12. Mission complete | Hero shot of Ms. Sara with classroom behind her. | Total XP (maximum 100), challenge summary, illustrative readiness, earned achievements, Replay and Next Mission buttons. | Completion chime; next mission teaser: Facilitate & Synthesize. |

Frame 11 previews the subsequent learning phase rather than implying that all three learning activities are completed within the first ten minutes.

## Branching and recovery scene specifications

- **Challenge 1 incorrect:** show a student asking what they are expected to learn. Offer a short recovery decision to clarify the learning intention and success criteria; then return to Challenge 2.
- **Challenge 2 incorrect:** show incomplete or ambiguous evidence. Let the player reorder the steps with a hint before moving on.
- **Challenge 3 variant A:** a student adds rather than subtracts 5. Use targeted questioning to uncover the operation misconception.
- **Challenge 3 variant B:** a student answers 7 correctly but cannot justify it. Ask why subtracting 5 from both sides preserves equality.
- **Challenge 4 incorrect:** highlight the mismatched groups and allow the player to reconsider their support or enrichment plan.
- Recovery routes provide feedback and practice; do not award additional XP beyond the 100-point mission cap. The production team can decide whether corrected answers earn partial credit; the current prototype scores first submissions only.

## Visual and production direction

- Keep Ms. Sara, the classroom, student characters, lighting, and wardrobe consistent throughout.
- Use a 9:16 mobile-first screen with readable controls, generous touch targets, and a persistent mission HUD. The two storyboard sheets are landscape presentation references.
- Separate illustrated scenes from live interface elements; implement the questions as accessible controls, not flattened images.
- Use subtle motion, short dialogue, optional sound, captions, and reduced-motion support. Do not force real-time countdowns.
- Animate decisions and consequences, not just transitions. Include replay and alternate evidence routes to encourage exploration.
- Treat the storyboard artwork as conceptual rather than actual Alef platform screenshots or approved branding. Validate final UI, terminology, scoring and pedagogy before release.

## Deliverable status

This is a combined game design and cinematic storyboard specification for Mission 01. It includes the full four-challenge content and proposed production behavior, not a deployed Telegram game. The two referenced PNG files should remain alongside this Markdown file for the illustrations to render in a local Markdown viewer.
