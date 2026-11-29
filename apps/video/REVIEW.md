# Review

Checked with `hyperframes snapshot` at every beat: the intro rings, the question, the call, the twist, the loss figure, the playbook, practice, the reveal, setup, the random ring, the caller beat, the stopped call, the referee, both language phones and the end card.

Fixed during review:
- The ringing phone from the random beat stayed on screen through the caller beat and the stopped call.
- English captions repeated the words already on screen in the intro and the twist, so they are hidden there.
- The Hindi and Kannada labels collided with a section heading.

Known and accepted:
- `hyperframes check` reports `Date.now`, `Math.random`, `requestAnimationFrame` and template selectors inside the bundled React and ui-sdk code. Every frame is drawn from timeline time through `flushSync`, and CSS animations inside the iframes are paused or finished each frame, so these do not change output.
- The motion audit reads the outer document only, so it reports dead stretches while captions change inside the phone frames.
- The first call runs 48 s at its recorded speed, because it is the proof.
