# Wordless voiced reactions (mock)

`hmm.mp3`, `oh.mp3`, `oh2.mp3`: short wordless reactions for the girls, rendered offline with the
English voice from `tools/audio` (Kokoro-82M v1.0, Apache-2.0; voices af_bella, af_heart, af_sarah),
pitched up three semitones and normalised. Each is under 0.6 s. The game varies playback rate a
little per girl. `silence.mp3` is the silent loop that unlocks sound on iPhones set to silent.

Not judged by ear yet: they were rendered and measured in a session with no audio output. A person
must listen before they go into the build. If they sound wrong, the fallback is the crowd reactions
in `public/audio/items` (kids-answer, kids-whisper, kids-cheer-soft).
