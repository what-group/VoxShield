# Data sources

| File | Source | Licence | Used for |
| --- | --- | --- | --- |
| `hinglish.json` | [Indian Cyber Scam PhoneCall Hinglish Dataset](https://huggingface.co/datasets/ysangam/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset) | Apache-2.0. The dataset card limits use to research, education and defence | Example tactics the practice caller borrows, a few per drill |
| `rbi.json` | Written by the VoxShield team | Own text | What the coach says a real scammer would have taken, and the warning signs |

## Building `hinglish.json`

```bash
pnpm --filter @workspace/ml data
```

The script downloads the CSV into a fresh temporary folder and keeps sentences from rows labelled as scams, without the blackmail rows. It drops greetings, lottery lines and near copies, hides links, UPI IDs and numbers of five digits or more, and sorts each sentence into a script by keyword.

The dataset's own categories often do not match the text, so they are ignored. Its 10,000 rows come down to a few dozen distinct sentences, and none of them is about an electricity bill, so the power cut script borrows no examples.

## Not used yet

| Source | Why |
| --- | --- |
| [RBI BE(A)WARE booklet](https://rbidocs.rbi.org.in/rdocs/content/pdfs/BEAWARE07032022.pdf) | RBI's server asks for a human check, so `rbi.json` still needs to be compared with the booklet |
| [ICFD-31k](https://github.com/SPELLAILab/ICFD-31k) | Its licence forbids creating scam scripts, which is what the practice caller does |
| [AI4Bharat IndicVoices](https://huggingface.co/datasets/ai4bharat/IndicVoices) | Gated and several GB, and nothing here trains or tests a speech model |
