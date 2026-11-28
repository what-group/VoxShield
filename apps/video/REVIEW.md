# Review

Checked with `hyperframes snapshot` in the real renderer at every scene and transition.

Fixed during review:
- The shell's `html, body { width: 1920px }` was inlined into the iframe documents, so scrolling pages laid out 1920 px wide. Shell styles are now scoped to `html[data-film-shell]`.
- The Hindi call showed an English "Yes." left from the consent pre-roll. Pre-rolls now use each language's own yes word.
- The rules push-in cropped the section kicker, the language-to-reports hand-off left an empty frame, and source lines sat under the 28 px floor.

Known and accepted:
- `hyperframes check` reports `Date.now`, `requestAnimationFrame` and template selectors inside the bundled React and ui-sdk code. Every frame is drawn from timeline time through `flushSync`, and CSS animations inside the iframes are paused or finished each frame, so these do not change output.
- The motion audit reads the outer document only, so it reports "dead stretches" while the iframe content is changing.
- Parent replies use the macOS voice Tara until real recordings are added (`recordings/LINES.md`).
