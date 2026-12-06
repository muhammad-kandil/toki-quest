---
name: natural-dialogue
description: Make game dialogue and on-screen text sound like real people, in English and Arabic. Use when writing or reviewing lines for teachers and students, consequence text, hints, buttons and result cards. Removes stiff, textbook and machine-sounding phrasing while keeping Alef's doc wording untouched.
---
# Natural dialogue

A studio skill written by Toki Studio (inspired by the public "humanizer" idea; no third-party code).

## What stays fixed
Text copied from Alef's docs (questions, options, answer keys) is never rewritten. This skill is for
team-written lines: what characters say, consequence lines, hints, captions, buttons.

## Pass 1: cut what sounds written by a machine or a textbook
- Stock openers and closers ("Great question!", "Let's dive in", "In conclusion").
- Triplets and balanced pairs used for rhythm, "not X but Y" framing, rhetorical questions with instant answers.
- Abstract nouns where a person would use a verb ("demonstrates understanding" → "gets it").
- Lines where every character speaks in the same complete, polite sentence.
- Explaining the lesson out loud. The scene shows it; the line should not.

## Pass 2: make it a person
- A 12-year-old says "Miss! It's 17!" not "I believe the answer is 17."
- Give each character a voice: Alya quick and loud, Dana calm and brief, Shaikha jokes, Meera hesitant.
- Teachers are warm and specific: "How did you get 17, Alya?" beats "Can you explain your reasoning?"
- Bubbles are 90 characters or fewer. One thought per bubble. Fragments are fine.
- Read it aloud. If you would not say it, rewrite it.

## Arabic
- Modern Standard, but light: short sentences, natural classroom phrasing («يا معلّمة! الجواب ١٧!»).
- Never translate word for word from English. Write the line fresh in Arabic.
- Address the player in gender-neutral forms; characters speaking to each other keep natural gender.
- Arabic-Indic digits in Arabic text; keep equations left-to-right.

## Output
The revised line, and for anything you changed in meaning, one short note on why. Flag new lines
`draft: true` and Arabic `needsNativeReview: true`.
