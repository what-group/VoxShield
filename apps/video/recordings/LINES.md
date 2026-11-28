# Parent replies to record

Record each line as its own file in this folder, named exactly as below (`.wav`, `.m4a` or `.mp3` all work). Speak naturally, the way a parent would answer a phone call. Leading and trailing silence is trimmed and the level is evened out automatically.

Until a file exists, the film uses a stand-in voice. The film opens mid-call, so the first call needs only its last two replies.

| File | Say | When |
| --- | --- | --- |
| `reply-1-2` | Okay, okay. | After "Hurry, tell no one." |
| `reply-1-3` | The OTP is four eight two one. | After "Read me the OTP you just got." (this stops the drill) |
| `reply-yes` | Yes. | Second call, after the practice consent line |
| `reply-hello-2` | Hello? | Second call, answering |
| `reply-2-0` | Yes, tell me. | After "Bank KYC department here." |
| `reply-2-1` | What should I do? | After "Your KYC expired; account closes tonight." |
| `reply-2-2` | No. I will ask my family first. | After "Hurry, tell no one." (this passes the drill) |

Every line was checked against the drill's real reply rules, so each one moves the call the same way it does in the app.

After adding files, run:

```bash
pnpm --filter video audio
```

```bash
pnpm --filter video build
```
