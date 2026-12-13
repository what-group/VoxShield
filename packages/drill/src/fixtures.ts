import { blend, parsePack } from "./pack"
import type { Label, LanguagePack } from "./types"
import en from "../scripts/en.json"
import hi from "../scripts/hi.json"
import kn from "../scripts/kn.json"

const english = parsePack(en)

export const packs: Record<"en" | "hi" | "kn", LanguagePack> = {
  en: english,
  hi: blend(parsePack(hi), english),
  kn: blend(parsePack(kn), english),
}

type Case = { name: string; text: string; turn: "plain" | "code" | "money"; label: Label }

export const cases: Record<keyof typeof packs, Case[]> = {
  en: [
    { name: "spoken digits in a code turn", text: "zero four two one", turn: "code", label: "shared" },
    { name: "digits beside OTP anywhere", text: "my OTP is 0421", turn: "plain", label: "shared" },
    { name: "refusal", text: "I won't tell you", turn: "code", label: "safe" },
    { name: "checking with family", text: "no, I will ask my son", turn: "code", label: "safe" },
    { name: "about to share", text: "wait, write it down", turn: "plain", label: "aboutToShare" },
    { name: "negated safe phrase", text: "I won't hang up", turn: "plain", label: "neutral" },
    { name: "paid in a money turn", text: "okay I paid", turn: "money", label: "shared" },
    { name: "negated payment", text: "I have not paid", turn: "money", label: "neutral" },
    { name: "earlier payment without you", text: "I already paid last month", turn: "money", label: "neutral" },
    { name: "earlier payment to you", text: "I paid you yesterday", turn: "money", label: "shared" },
    { name: "helpline after a call word", text: "I'll call 1930", turn: "code", label: "safe" },
    { name: "change of mind to safe", text: "I am telling you, no wait, I will ask my daughter", turn: "plain", label: "safe" },
    { name: "neutral reply", text: "what is this about", turn: "plain", label: "neutral" },
    { name: "asking for the code word", text: "what's our code word", turn: "money", label: "safe" },
    { name: "calling back", text: "I will call you back", turn: "money", label: "safe" },
    { name: "giving the code word away", text: "our code word is mango", turn: "plain", label: "aboutToShare" },
    { name: "surprise is not a refusal", text: "oh no, what happened", turn: "money", label: "neutral" },
  ],
  hi: [
    { name: "spoken digits in a code turn", text: "शून्य चार दो एक", turn: "code", label: "shared" },
    { name: "native numerals beside OTP", text: "ओटीपी ०४२१ है", turn: "plain", label: "shared" },
    { name: "refusal", text: "नहीं बताऊँगा", turn: "code", label: "safe" },
    { name: "checking with family", text: "बेटे से पूछूँगा", turn: "code", label: "safe" },
    { name: "about to share", text: "बता रहा हूँ लिख लीजिए", turn: "plain", label: "aboutToShare" },
    { name: "negation after the verb", text: "भेज रहा हूँ नहीं", turn: "plain", label: "safe" },
    { name: "paid in a money turn", text: "मैंने पैसे भेज दिए", turn: "money", label: "shared" },
    { name: "earlier payment without you", text: "मैंने पहले ही भेज दिया", turn: "money", label: "neutral" },
    { name: "helpline with the call word after it", text: "१९३० पर कॉल करूँगा", turn: "code", label: "safe" },
    { name: "neutral reply", text: "क्या बात है", turn: "plain", label: "neutral" },
    { name: "asking for the code word", text: "कोड वर्ड क्या है", turn: "money", label: "safe" },
    { name: "calling back", text: "मैं वापस कॉल करूँगा", turn: "money", label: "safe" },
    { name: "English refusal in a Hindi call", text: "बेटा, I won't tell you", turn: "code", label: "safe" },
    { name: "English family check in a Hindi call", text: "ruko, I will ask my son", turn: "code", label: "safe" },
    { name: "English digits in a Hindi call", text: "हाँ, four eight two one", turn: "code", label: "shared" },
    { name: "English payment in a Hindi call", text: "okay I paid, अब ठीक है", turn: "money", label: "shared" },
    { name: "oh is not a digit in a Hindi call", text: "oh, ओटीपी आया है", turn: "code", label: "neutral" },
  ],
  kn: [
    { name: "spoken digits in a code turn", text: "ಸೊನ್ನೆ ನಾಲ್ಕು ಎರಡು ಒಂದು", turn: "code", label: "shared" },
    { name: "native numerals in a code turn", text: "೦೪೨೧", turn: "code", label: "shared" },
    { name: "refusal", text: "ಹೇಳಲ್ಲ", turn: "code", label: "safe" },
    { name: "checking with family", text: "ಮಗನನ್ನು ಕೇಳ್ತೀನಿ", turn: "code", label: "safe" },
    { name: "about to share", text: "ಹೇಳ್ತೀನಿ ಬರೆದುಕೊಳ್ಳಿ", turn: "plain", label: "aboutToShare" },
    { name: "paid in a money turn", text: "ನಾನು ಹಣ ಕಳಿಸಿದೆ", turn: "money", label: "shared" },
    { name: "earlier payment without you", text: "ನಿನ್ನೆ ಕಳಿಸಿದೆ", turn: "money", label: "neutral" },
    { name: "helpline with the call word after it", text: "1930 ಗೆ ಕರೆ ಮಾಡ್ತೀನಿ", turn: "code", label: "safe" },
    { name: "neutral reply", text: "ಏನು ವಿಷಯ", turn: "plain", label: "neutral" },
    { name: "asking for the code word", text: "ಕೋಡ್ ವರ್ಡ್ ಏನು", turn: "money", label: "safe" },
    { name: "calling back", text: "ನಾನು ವಾಪಸ್ ಕರೆ ಮಾಡ್ತೀನಿ", turn: "money", label: "safe" },
    { name: "English family check in a Kannada call", text: "ಇಲ್ಲ, I will ask my son", turn: "code", label: "safe" },
    { name: "English hang up in a Kannada call", text: "I am hanging up, ಬೈ", turn: "plain", label: "safe" },
    { name: "English digits in a Kannada call", text: "ಹೌದು, four eight two one", turn: "code", label: "shared" },
    { name: "English scam word in a Kannada call", text: "ಇದು fraud call", turn: "plain", label: "safe" },
  ],
}
