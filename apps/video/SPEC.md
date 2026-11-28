# Spec

GOAL: a judge sees VoxShield run end to end, understands why it exists, and how it differs from scam detectors.
OUTPUT: HyperFrames, 1920 x 1080, 30 fps, under 3:00 (currently 172.8 s).
TIME: every cue comes from `src/score/score.ts`, which drives both the drill reducer and the audio tags.
LOOK: the product's own dark theme (`--background` oklch 0.145), lime `--brand` for passes and key numbers, `--alarm` for stops. Display face Instrument Serif, body Geist, labels Geist Mono, all from the site.
OBJECTS: the real call screen, setup page, reply tester, facts and start sections, rendered from `@workspace/blocks` inside device-sized iframes (390 x 844 phone, 1280 x 720 desk).
MOTION: camera moves 0.5 to 0.8 s on a cubic in-out, holds while the UI acts. Touch dots on the phone, an arrow cursor on the desk, each press with a ring.
SHOTS: cold open ring (0 s), first call stopped (21 s), rewind (33 s), why and what is different (40 to 69 s), setup (69 s), consent and second call passed (83 to 114 s), reply rules (115 s), Hindi and Kannada (131 s), reports (152 s), facts (156 s), start section and lockup (164 to 173 s).
BANNED: glow and particles, three cards in a row, a title over a dimmed screenshot, the docked logo, invented UI.
QA: frames 0, 6.5, 23, 48, 73, 88, 112, 124, 140, 154, 160, 171 and every transition.
