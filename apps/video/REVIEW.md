# Review

Checked with `hyperframes snapshot` at every beat: the four intro rings, the question, the answer, two moments in the call, Passed, both twist lines, the loss figure, the reveal, setup before and after the tap, the random ring, the referee, both language phones and the end card.

Fixed during review:
- The Hindi and Kannada labels collided with a section heading at the top of the frame. The heading is gone and each label sits above its phone.

Known and accepted:
- `hyperframes check` reports `Date.now`, `Math.random`, `requestAnimationFrame` and template selectors inside the bundled React and ui-sdk code. Every frame is drawn from timeline time through `flushSync`, and CSS animations inside the iframes are paused or finished each frame, so these do not change output.
- The motion audit reads the outer document only, so it reports dead stretches while captions change inside the phone frames.
- The call runs 47 s. It is the proof, so it plays at the speed it was recorded.
