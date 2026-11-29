# Spec

GOAL: a judge believes a real scam call for 30 seconds, learns it was a VoxShield drill, and leaves knowing how it works and that it runs in English, Hindi and Kannada.
OUTPUT: HyperFrames, 1920 x 1080, 30 fps, under 3 minutes. Storyline A in `STORYLINES.md`, told by a Hinglish narrator with English captions.
TIME: every cue comes from `src/score/score.ts`, which drives the drill reducer and the audio tags.

## Shots

| Time | Shot |
| --- | --- |
| 0.0 | Close-up of the real incoming call screen at 2.4x, buzzing 3 px on every ring burst. Warm dark ground |
| 0.0 to 6.0 | Four ring bursts. On each, a hard cut to a new framing (avatar, "Unknown number", the Accept button, wide) and one word block slams in at 180 px Instrument Serif: "Your bank", "The electricity office", "The police", "Your son", alarm red, with an impact hit |
| 6.0 to 7.6 | "Who's calling your mother today?" in white at 120 px, held, the ring keeps going |
| 7.6 | A thumb taps Accept. The music and ring cut to silence for 0.3 s, then the caller's first line through the phone filter over call-centre noise |
| 7.6 to ~38 | The real Gemini call. The caller's words build on the call screen as captions. The parent says no three times and the caller climbs: reassurance, then a senior, then a deadline |
| ~38 | "Passed" lands in lime. Ground warms to lime |
| ~40 | Pull back. "This call is fake" types in white, then "The next one won't be" in alarm red |
| ~45 | ₹22,845 crore counts up, with the Ministry of Home Affairs source line |
| ~50 | The reveal: VoxShield mark and "Surprise scam calls that teach your parents to say no" |
| ~54 | Setup on the parent's phone, the real `/drill` page, a tap on "They agree, turn calls on" |
| ~60 | A clock spins through the week and the phone rings at a random hour |
| ~64 | The referee: the real reply tester, "the OTP is 4 8 2 1" stops the call |
| ~71 | Two phones, real Hindi and Kannada Gemini callers with captions |
| ~79 | End card: the mark carried in, "Try a call" button, `docker compose up`, the repo address, held 3 s |

## Look

Ground: warm near-black oklch(0.17 0.015 60) with a soft window light during the call, then the site's dark theme oklch(0.145 0 0). Display Instrument Serif, body Geist, labels Geist Mono. Lime `--brand` only for Passed, the reveal and the end card. Alarm red for the four caller names and Stopped.

## Sound

The real VoxShield ringtone, real Gemini caller audio through a 300 to 3400 Hz filter with the call-centre ambience, the parent's lines from the ElevenLabs parent voice, a tense low pulse under the intro that cuts dead at the answer, a lift at "The next one won't be", a hit on each title.

## Motion

Intro cuts are hard cuts on the ring, no easing. After that the camera moves 0.5 to 0.7 s on a cubic in-out and holds while the UI acts. Touch dots on the phone, an arrow on the desk.

BANNED: glow and particles, three cards in a row, a title over a dimmed screenshot, the docked logo, invented UI, a narrator repeating what the screen says, everything fading and sliding up.

QA: frames 0, 1.5, 3, 4.5, 6.5, 7.8, 20, 38, 41, 46, 51, 56, 62, 67, 74, 82 and every transition.
