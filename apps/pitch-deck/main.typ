#import "theme.typ": *

#let team = ("Anish Shobith P S", "Santhsim Virile Dsouza", "Shawn Wren Saldanha")

#set document(title: "VoxShield pitch deck", author: team, date: none)
#show: theme

#let names = grid(
  columns: 3,
  column-gutter: 22pt,
  ..team.map(name => text(size: 12.5pt, name)),
)

#grid(
  columns: (1fr, 138pt, 138pt),
  column-gutter: 16pt,
  rows: 1fr,
  [
    #image("/apps/web/app/icon.svg", width: 42pt, alt: "VoxShield logo")
    #v(1fr)
    #label[India Runs on Voice]
    #v(2pt)
    #text(font: display, size: 74pt)[VoxShield]
    #v(-34pt)
    #text(font: display, size: 28pt, fill: lime)[A scam call fire drill that rings your parents unannounced]
    #v(1fr)
    #label(fill: muted)[Team]
    #v(2pt)
    #names
  ],
  align(top, pad(top: 14pt, phone("ring", "Incoming call from an unknown number", width: 138pt))),
  align(bottom, pad(bottom: 14pt, phone("stopped", "Practice call stopped when money was about to be sent", width: 138pt))),
)

#slide[Summary][VoxShield in one page][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 30pt,
    row-gutter: 16pt,
    [
      #label[Problem]
      #v(2pt)
      #text(size: 13pt)[Indians reported 28.15 lakh cyber fraud cases and lost at least Rs 22,495 crore in 2025. Parents know never to share an OTP, but a fast, official-sounding caller talks them past the rule. Only 8% of Indians over 60 know how to report cyber fraud.]
    ],
    [
      #label[Solution]
      #v(2pt)
      #text(size: 13pt)[A scam call fire drill. A practice scam call rings the parent's phone at a random time. An AI caller pushes harder after every no. Three refusals pass. Sharing a code or agreeing to pay stops the call, a coach explains, and the family gets the result.]
    ],
    [
      #label[Addressable market]
      #v(2pt)
      #text(size: 13pt)[149 million Indians are 60 or older, rising to 347 million by 2050. About 6.4 crore of them have a smartphone, and about 1.7 crore of those live without their children nearby.]
    ],
    [
      #label[Dependencies and go to market]
      #v(2pt)
      #text(size: 13pt)[Gemini Live runs the caller and ElevenLabs the coach. A drill costs about US\$0.04, or US\$0.16 with the voice coach, and every service has a fallback. Families use it free and spread it, and institutions pay per member.]
    ],
  )
  #v(1fr)
  #takeaway[Live today in English, Hindi and Kannada, with no audio or phone numbers stored]
]

#slide[Problem and solution][Parents know the rule and still lose it on a live call][
  Most know never to share an OTP, but a fast, official-sounding caller gets past that.

  #v(14pt)
  #grid(
    columns: (1fr, 1fr, 1fr),
    column-gutter: 12pt,
    ..(
      ([28.15 lakh], [cyber fraud cases reported in 2025]),
      ([Rs 22,495 cr], [or more lost to cyber fraud in 2025]),
      ([31.09 lakh], [spam call and message complaints in 2025]),
    ).map(((value, detail)) => stack(
      spacing: 8pt,
      text(font: display, size: 44pt, fill: lime, value),
      text(size: 12pt, fill: muted, detail),
    )),
  )
  #v(22pt)
  #diagram({
    for (index, item) in ([Blocked KYC], [Power cut tonight], [Parcel with drugs], [Family needs money]).enumerate() {
      let y = -index * 30
      node(0, y, 170, 24, text(size: 11pt, item))
      arrow((170, y - 12), (286, -57), color: line-color)
    }
    node(290, -25, 190, 64, entry([A caller who keeps talking], [Urgent, official, sometimes a cloned family voice]))
    arrow((480, -57), (560, -57), color: alarm)
    node(564, -25, 182, 64, entry([OTP or money gone], [A teacher in Indore reportedly lost #box[Rs 97,500]], color: alarm), edge: alarm)
  })
  #v(1fr)
  #takeaway[Why now: family voices are being cloned for money requests, and a web push can ring a parent's phone for free]
  #v(2pt)
  #source[Sources: #link("https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930")[ThePrint] on cases and losses, #link("https://www.outlookbusiness.com/news/consumers-complain-about-1722-lakh-pesky-calls-sms-till-may-this-year-mos-telecom")[Outlook Business] on complaints, #link("https://www.freepressjournal.in/indore/indore-cyber-crime-43-year-old-school-teacher-falls-victim-to-ai-voice-cloning-loses-97k")[Free Press Journal] on the Indore case]
]

#slide[Problem and solution][The four calls that keep working][
  Scam calls in India follow a handful of scripts. Each one borrows a name the parent trusts, sets a deadline and asks for secrecy before it asks for a code or money. VoxShield rehearses these four.
  #v(10pt)
  #sheet(
    columns: (118pt, 1fr, 1fr, 120pt),
    header: ([Script], [Who the caller claims to be], [The pressure], [What they want]),
    [Blocked KYC], [A bank's KYC desk with a branch name and a senior officer], [The account and card will be blocked tonight], [The OTP sent to the phone],
    [Power cut], [The electricity board's billing office], [Power will be cut in an hour for an unpaid bill], [A small payment by UPI, then card details],
    [Digital arrest], [Cyber crime police or a courier about a parcel with drugs], [An arrest warrant, and orders not to tell anyone or hang up], [A large transfer to clear their name],
    [Family emergency], [A son, daughter or grandchild, sometimes in a cloned voice], [An accident or police case that needs money now], [An urgent UPI transfer],
  )
  #v(1fr)
  #takeaway[The script changes, the shape does not: a trusted name, a deadline, a secret, then the code or the money]
]

#slide[Problem and solution][Why knowing the rule is not enough][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 30pt,
    [
      #label[What happens on a live call]
      #v(6pt)
      #points(
        size: 11.5pt,
        gap: 10pt,
        [The caller is fast and sounds official, and keeps talking through any doubt],
        [Real details (a branch, a city, a name) make the story feel checked],
        [A deadline leaves no time to call a child or the bank],
        [Secrecy cuts the parent off from the people who would stop it],
        [Most parents have read the advice, but no one has practised refusing a person who will not stop],
      )
    ],
    [
      #label[The numbers]
      #v(6pt)
      #text(size: 13pt)[1,03,488 senior citizens lodged financial cyber fraud complaints in 2025.]
      #v(10pt)
      #text(size: 13pt)[Only 8% of Indians aged 60 or older know how to report cyber fraud on the national portal, against 24.2% of younger adults.]
      #v(10pt)
      #text(size: 13pt)[Digital arrest scams alone reached 1,23,672 cases and Rs 1,918 crore in losses in 2024.]
      #v(10pt)
      #text(size: 13pt)[1 in 4 Indians over 60 lives alone or only with a spouse or others, so the call often reaches them with no one to check with.]
    ],
  )
  #v(1fr)
  #source[Sources: Ministry of Home Affairs via #link("https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w")[Asianet Newsable], NSS CMS:T 2025 via #link("https://www.ideasforindia.in/topics/governance/making-indias-digital-public-infrastructure-work-for-older-citizens")[Ideas for India], MHA data via #link("https://theprint.in/india/governance/after-465-spike-in-2024-mha-data-shows-digital-arrest-scams-are-on-a-decline-in-india/2857002")[ThePrint], #link("https://www.iipsindia.ac.in/sites/default/files/other_files/LASI_W1_Elderly_India.pdf")[LASI Wave 1]]
]

#slide[Problem and solution][A practice scam call that arrives without warning][
  #grid(
    columns: (1fr,) * 4,
    column-gutter: 16pt,
    row-gutter: 10pt,
    align: center + top,
    phone("ring", "Incoming call from an unknown number"),
    phone("call", "AI caller speaking while the parent refuses"),
    phone("passed", "Passed result after the parent refused"),
    phone("stopped", "Stopped result after the parent agreed to pay"),
    entry([1\. It rings], [At a random time inside the window the parent agreed to]),
    entry([2\. They talk], [An AI caller poses as a bank, an officer or their child]),
    entry([3\. Passed], [Saying no three times or hanging up], color: lime),
    entry([4\. Stopped], [Starting to share a code or agreeing to pay, then a coach explains], color: alarm),
  )
]

#slide[Problem and solution][One drill, step by step][
  #sheet(
    columns: (100pt, 1fr),
    header: ([Step], [What happens]),
    size: 12pt,
    [1\. Set up], [The adult child opens VoxShield on the parent's phone, picks a language (English, Hindi or Kannada) and how many surprise calls a week, and reads the consent line aloud. Nothing is scheduled until the parent agrees.],
    [2\. Surprise ring], [At a random time inside the agreed window, a web push rings the phone like an incoming call from an unknown number. The scam is picked at random from the four scripts.],
    [3\. The call], [The parent answers and talks out loud. A Gemini Live caller plays a new name, town and senior each time, answers questions and can be talked over.],
    [4\. Pressure], [Every no makes the caller push harder: a senior's name, a friend's reference, a tighter deadline. Doubt such as "I think you are lying" counts as a refusal.],
    [5\. Passed], [Saying no three times, hanging up or saying they will check with family passes the drill.],
    [6\. Stopped], [Starting to read a code, agreeing to pay or asking for the UPI ID stops the call at once. A voice coach explains what a real scammer would have taken and one rule to remember.],
    [7\. Family], [The child's phone gets the result, with a message to share in the family WhatsApp group.],
  )
]

#slide[Problem and solution][Voice goes both ways and word rules referee][
  #align(center, diagram({
    node(0, 0, 170, 54, entry([Surprise timer], [QStash, or the server itself]))
    node(278, 0, 190, 54, entry([Parent's phone], [Answers and talks out loud]))
    node(576, 0, 170, 54, entry([Gemini Live caller], [Four scams, three languages]))
    arrow((170, -27), (276, -27))
    note(223, -17, [web push])
    arrow((470, -27), (574, -27), both: true)
    note(522, -17, [live audio])

    node(278, -100, 190, 54, entry([Referee], [Word rules in English, Hindi and Kannada], color: lime), edge: lime)
    arrow((373, -54), (373, -98), color: lime)
    note(381, -77, [every reply], anchor: "west")
    arrow((661, -54), (661, -127), (470, -127), dashed: true)
    note(566, -117, [clear yes or no])

    node(150, -200, 200, 54, entry([ElevenLabs coach], [Explains what happened, by voice]))
    node(396, -200, 200, 54, entry([Family phone], [Gets the result, with WhatsApp share]))
    arrow((373, -154), (373, -177), (250, -177), (250, -198))
    arrow((373, -154), (373, -177), (496, -177), (496, -198))
    note(266, -167, [pass or stop], color: paper)
  }))
  #v(1fr)
  #takeaway[There is no login, and VoxShield keeps no audio, transcripts or phone numbers]
]

#slide[Problem and solution][The skill is saying no to someone who keeps talking][
  #grid(
    columns: (1fr, 330pt),
    column-gutter: 36pt,
    [
      #label[Practice beats reading]
      #v(2pt)
      Practice on simulated scams improved scam spotting days later, while reading tips did not. That study used email.
      #v(2pt)
      #source[#link("https://crr.bc.edu/?p=25920")[Center for Retirement Research]]
      #v(16pt)
      #label[Warnings by phone carry over]
      #v(2pt)
      Older past victims who got a warning call were less likely to accept a mock phone scam weeks later.
      #v(2pt)
      #source[#link("https://pmc.ncbi.nlm.nih.gov/articles/PMC4199235")[Published study on PubMed Central]]
    ],
    diagram({
      node(105, 0, 120, 48, entry([Surprise ring], none))
      node(210, -100, 120, 48, entry([Say no aloud], none))
      node(105, -200, 120, 48, entry([Voice feedback], [Family hears too]))
      node(0, -100, 120, 48, entry([Next drill], none))
      arrow((227, -24), (270, -24), (270, -98), color: lime)
      arrow((270, -148), (270, -224), (227, -224), color: lime)
      arrow((103, -224), (60, -224), (60, -150), color: lime)
      arrow((60, -100), (60, -24), (103, -24), color: lime)
      note(165, -124, [Practice loop], color: lime)
    }),
  )
  #v(1fr)
  #takeaway[One script rehearses the family emergency scam and teaches a family code word]
]

#slide[Problem and solution][A drill must never become the thing it trains against][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 30pt,
    [
      #label[Consent and control]
      #v(6pt)
      #points(
        size: 13pt,
        gap: 10pt,
        [The parent hears and agrees to a consent line before any call is scheduled],
        [Calls come only inside the window and frequency the family chose],
        [A stopped call says at once that it was practice, and gives the 1930 cyber fraud helpline],
        [The family can turn surprise calls off at any time],
      )
    ],
    [
      #label[What we keep and what we do not]
      #v(6pt)
      #points(
        size: 13pt,
        gap: 10pt,
        [No audio, transcripts, phone numbers or logins are stored],
        [The ring is a web push to a device that opted in, never a call to a phone number, so it cannot be turned on a stranger],
        [The scripts are fixed in the code, so the caller cannot be told to run a new scam],
        [Word rules in each language, not the AI, decide pass or stop],
      )
    ],
  )
  #v(1fr)
  #takeaway[Built for India's Digital Personal Data Protection Act, 2023: consent first and minimal data]
]

#slide[Problem and solution][Warnings and advice give a parent no practice][
  #grid(
    columns: (480pt, 1fr),
    column-gutter: 26pt,
    diagram({
      import cetz.draw: *
      rect((20, 0), (480, -262), stroke: 0.9pt + line-color, radius: 7)
      line((250, 0), (250, -262), stroke: (paint: line-color, dash: "dashed"))
      line((20, -131), (480, -131), stroke: (paint: line-color, dash: "dashed"))
      note(135, -274, [Read or typed])
      note(365, -274, [Spoken])
      content((8, -196), angle: 90deg, text(size: 9.5pt, fill: muted)[Told what to do])
      content((8, -66), angle: 90deg, text(size: 9.5pt, fill: muted)[Practises])
      node(38, -42, 194, 44, entry([ScamDrill], [Typed chat]))
      node(38, -148, 194, 44, entry([Advice and videos], [Never answers a caller]))
      node(38, -202, 194, 44, entry([Airtel and Google], [Warn during a call]))
      node(268, -14, 194, 54, entry([VoxShield], [Surprise calls in Indian languages, family hears], color: lime), edge: lime)
      node(268, -76, 194, 44, entry([HughKnew], [Cloned voices, US hackathon]))
      node(268, -174, 194, 44, entry([Reminder calls], [No test under pressure]))
    }),
    [
      #label(fill: alarm)[Limits]
      #v(6pt)
      #set text(size: 12pt)
      A web notification is easier to spot than a real call
      #v(8pt)
      iPhones need the site added to the home screen
      #v(8pt)
      Hindi and Kannada text still needs a native speaker's review
      #v(8pt)
      Calls come only after consent, inside the agreed window
    ],
  )
]

#slide[Addressable market][Adult children set it up and their parents answer][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 40pt,
    [
      #label[Two users]
      #v(8pt)
      #diagram({
        node(0, 0, 330, 58, entry([Adult child], [Worried about a parent who often lives apart]))
        node(0, -150, 330, 58, entry([Older parent or grandparent], [Gets spam calls and practises on their own phone]))
        arrow((90, -58), (90, -148), color: lime)
        note(100, -104, [sets up drills], color: paper, anchor: "west")
        arrow((240, -150), (240, -60), color: lime)
        note(232, -104, [results], color: paper, anchor: "east")
      })
    ],
    [
      #label[Indians aged 60 or older]
      #v(8pt)
      #diagram({
        import cetz.draw: *
        rect((40, -190), (130, -190 + 149 * 0.46), fill: lime.darken(35%), stroke: none, radius: 3)
        rect((200, -190), (290, -190 + 347 * 0.46), fill: lime, stroke: none, radius: 3)
        line((10, -190), (320, -190), stroke: 0.9pt + line-color)
        content((85, -190 + 149 * 0.46 + 5), anchor: "south", text(font: display, size: 26pt)[149 million])
        content((245, -190 + 347 * 0.46 + 5), anchor: "south", text(font: display, size: 26pt)[347 million])
        note(85, -202, [2022, about 1 in 10])
        note(245, -202, [2050 projected, about 1 in 5])
      })
    ],
  )
  #v(1fr)
  #takeaway[The first users are parents with a smartphone and a child who sets it up]
  #v(2pt)
  #source[Source: #link("https://india.unfpa.org/en/news/india-ageing-elderly-make-20-population-2050-unfpa-report")[UNFPA India Ageing Report 2023]]
]

#slide[Addressable market][From every older Indian to the families we reach first][
  #sheet(
    columns: (170pt, 120pt, 1fr),
    header: ([Layer], [Size], [Basis]),
    size: 12pt,
    [Indians aged 60 or older], [14.9 crore], [149 million in 2022, projected to reach 347 million by 2050 (UNFPA India Ageing Report 2023)],
    [With a smartphone], [about 6.4 crore], [44.7% of people aged 60 to 69 and 42% of those 70 or older have smartphone access (NSS CMS:T 2025)],
    [Living without their children], [about 1.7 crore], [5.7% of older Indians live alone and 20.3% only with a spouse or others (LASI Wave 1)],
    [Target by 2028], [1 lakh families], [Reached through family links, housing societies, senior clubs and one institutional partner],
  )
  #v(14pt)
  #text(size: 13pt)[Smartphone access among people aged 50 to 59 is already 57.9%, so the group that can use VoxShield grows every year as they turn 60.]
  #v(1fr)
  #source[Sources: #link("https://india.unfpa.org/en/news/india-ageing-elderly-make-20-population-2050-unfpa-report")[UNFPA], NSS CMS:T 2025 via #link("https://www.ideasforindia.in/topics/governance/making-indias-digital-public-infrastructure-work-for-older-citizens")[Ideas for India], #link("https://www.iipsindia.ac.in/sites/default/files/other_files/LASI_W1_Elderly_India.pdf")[LASI Wave 1 fact sheet]]
]

#slide[Addressable market][Free for families, paid by groups that lose to fraud][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 30pt,
    [
      #label[Who pays]
      #v(6pt)
      #points(
        size: 13pt,
        gap: 10pt,
        [Families use it free],
        [Banks, insurers and fintechs pay per member per year],
        [Telecoms add it to senior and family plans],
        [Employers offer it as a benefit for employees' parents],
        [Housing societies and senior clubs run group drills, funded by CSR grants],
      )
    ],
    [
      #label[Why institutions pay]
      #v(6pt)
      #text(size: 13pt)[Banks reported 13,516 digital payment frauds of Rs 1 lakh or more in 2024-25, the largest category by count.]
      #v(12pt)
      #label[Planned price]
      #v(6pt)
      #text(size: 13pt)[Rs 199 to Rs 299 per family per year for institutions, covering one surprise drill a month with the voice coach. Twelve such drills cost us about US\$1.90.]
    ],
  )
  #v(1fr)
  #source[Source: RBI Annual Report 2024-25 via #link("https://www.business-standard.com/finance/news/bank-fraud-amount-triples-in-fy25-despite-drop-in-number-of-cases-rbi-125052900696_1.html")[Business Standard]]
]

#slide[Third-party dependencies][Every outside service has a fallback][
  #diagram({
    let rows = (
      ([Gemini Live], [Live AI caller, gemini-3.8-live], [Remove the key and calls still run], [Fixed script with browser speech recognition]),
      ([ElevenLabs], [Voice coach and script lines], [Capped at 35,000 characters, 4,000 on production], [The phone's own voice reads the lines]),
      ([Browser speech recognition], [Hears replies to the script], [Free with the browser], [Asks to check the mic. The live caller does not use it]),
      ([Web push], [Rings the phone by surprise], [Free today], [Start a drill with "Call me now"]),
      ([Vercel and Upstash], [Hosting, timers, rate limits], [Upstash is only needed on serverless hosts], [One Docker server keeps timers in memory]),
    )
    note(0, 12, label(fill: muted)[Service], anchor: "west")
    note(262, 12, label(fill: muted)[If it gets costly], anchor: "west")
    note(522, 12, label(fill: muted)[If it stops, we fall back to], anchor: "west")
    for (index, (name, use, cost, fallback)) in rows.enumerate() {
      let y = -index * 49
      node(0, y, 220, 43, entry(name, use))
      arrow((222, y - 21.5), (258, y - 21.5))
      node(262, y, 220, 43, text(size: 10.5pt, cost), back: ink)
      arrow((484, y - 21.5), (520, y - 21.5), color: lime)
      node(522, y, 224, 43, text(size: 10.5pt, fallback), edge: lime.darken(45%))
    }
  })
  #v(1fr)
  #takeaway[Our own word rules check every reply, so there is still a referee when the AI caller is gone]
]

#slide[Third-party dependencies][Voice providers and models][
  #sheet(
    columns: (112pt, 1fr, 1fr, 1fr),
    header: ([Provider], [What we use it for], [Published price], [Availability notes]),
    size: 10.6pt,
    [Google Gemini Live (gemini-3.8-live)], [The live AI caller: hears the parent, speaks back, can be talked over, in English, Hindi and Kannada], [Free tier at no charge. Paid: US\$3.00 per million audio input tokens (about US\$0.005 a minute) and US\$12.00 per million audio output tokens (about US\$0.018 a minute)], [Live models are new and their names change often. The free tier has rate limits, and we hit quota errors while testing. We pin the model id in one config file.],
    [ElevenLabs Agents], [The voice coach that explains a result after the call], [US\$0.08 a minute beyond the minutes a plan includes. LLM costs are billed at cost on top], [Each plan caps concurrent calls, from 4 on Free to 40 on Business. ElevenLabs' safety review blocked our first caller agent, which is why the caller moved to Gemini.],
    [ElevenLabs text to speech (Eleven v4 Turbo)], [The phone's voice for fixed script lines when there is no live caller], [US\$0.04 per 1,000 characters. The server reuses each line once generated], [Plans run from Free (10k credits) and Starter (US\$6, 30k credits) up to Business (US\$990, 6M credits).],
  )
  #v(1fr)
  #source[Prices from #link("https://ai.google.dev/gemini-api/docs/pricing")[Google AI pricing], #link("https://elevenlabs.io/pricing/api")[ElevenLabs API pricing] and #link("https://elevenlabs.io/pricing/agents")[ElevenLabs Agents pricing], November 2026]
]

#slide[Third-party dependencies][Platform services and open source][
  #sheet(
    columns: (112pt, 1fr, 1fr, 1fr),
    header: ([Service], [What we use it for], [Cost], [Availability notes]),
    size: 10.2pt,
    [Browser speech recognition], [Hears the parent's replies during the fixed script], [Free with the browser], [Works in Chrome and Safari, not Firefox, and needs a network in Chrome. The live caller does not need it.],
    [Web push], [Rings the parent's phone for a surprise call], [Free, carried by the browser makers' push services], [On iPhones it works only after the site is added to the home screen. "Call me now" starts a drill without push.],
    [Upstash Redis], [Rate limits, the production speech cap and surprise call records on serverless hosts], [Free up to 500,000 commands a month, then pay as you go], [Optional. A single Docker server keeps the same data in memory.],
    [Upstash QStash], [Timers that fire surprise calls on serverless hosts], [Free up to 1,000 messages a day, then US\$1 per 100,000], [Optional. The server's own timers do the same job.],
    [Hosting (Vercel or any Docker host)], [Runs the Next.js site and API], [Vercel's free Hobby plan is for non-commercial use, so a paid launch needs Pro or a small server], [The whole app runs from one docker compose file on port 3000, with no keys needed to start.],
    [Open source], [Next.js, React, faker for random names and towns, web-push], [Free under open source licences], [No vendor can switch these off.],
  )
  #v(1fr)
  #source[Upstash limits from #link("https://upstash.com/pricing/qstash")[QStash pricing] and the #link("https://upstash.com/blog")[Upstash blog]]
]

#slide[Third-party dependencies][What one drill costs][
  #grid(
    columns: (1fr, 300pt),
    column-gutter: 30pt,
    [
      #sheet(
        columns: (1fr, 96pt),
        header: ([Part of a three minute drill], [Cost in US\$]),
        size: 12pt,
        [Gemini Live listening for 3 minutes], [0.015],
        [Gemini Live speaking for about 1.5 minutes], [0.027],
        [Live caller total], [*0.04*],
        [ElevenLabs coach for about 1.5 minutes], [0.12],
        [With the voice coach], [*0.16*],
        [Fixed script lines, if the live caller is off], [under 0.03, once per line],
        [Web push, word rules, family result], [0],
      )
    ],
    [
      #label[Per drill]
      #v(6pt)
      #text(size: 13pt)[Caller only: about US\$0.04, or Rs 4.]
      #v(6pt)
      #text(size: 13pt)[With the voice coach: about US\$0.16, or Rs 14.]
      #v(14pt)
      #label[Cost lever]
      #v(6pt)
      #text(size: 13pt)[Running the coach only after a stopped call brings the average close to the caller alone.]
      #v(14pt)
      #source[At Rs 88 to the US dollar, from published prices and our measured call lengths]
    ],
  )
]

#slide[Third-party dependencies][Cost at scale, one drill per family a month][
  #sheet(
    columns: (1fr, 1fr, 1fr, 1fr),
    header: ([Families], [Drills a month], [Caller only, US\$ a month], [With voice coach, US\$ a month]),
    size: 13pt,
    [1,000], [1,000], [42], [160],
    [10,000], [10,000], [420], [1,600],
    [1,00,000], [1,00,000], [4,200], [16,000],
  )
  #v(14pt)
  #points(
    size: 13pt,
    gap: 10pt,
    [Hosting adds a small fixed cost: one server, or Vercel Pro, plus Upstash on pay as you go],
    [At 1 lakh families, the caller alone costs about US\$0.50 a family a year, against a planned price of Rs 199 to Rs 299],
    [Every provider has a cap we control: a credit limit on each ElevenLabs key, a character cap in the app and Gemini's own quota],
  )
  #v(1fr)
  #takeaway[Costs grow with use, not with sign-ups, because the app pays nothing until a call actually rings]
]

#slide[Third-party dependencies][Provider risks and how we handle them][
  #sheet(
    columns: (1fr, 62pt, 62pt, 1.4fr),
    header: ([Risk], [Likelihood], [Impact], [What we do]),
    size: 11pt,
    [Gemini Live model renamed, retired or changed], [Medium], [High], [The model id lives in one config file. If the caller fails, the fixed script and word rules still run the drill.],
    [Free tier quota runs out during a demo or pilot], [High], [Low], [The app falls back to the device's own voice and the fixed script, and tells the family that calls still work.],
    [Provider prices rise], [Medium], [Medium], [Per-key credit limits and the app's character cap stop surprises. The coach can be turned off to cut most of the cost.],
    [ElevenLabs safety review blocks an agent], [Already happened], [Medium], [We moved the caller to Gemini. The coach has a plain spoken fallback.],
    [Too many calls at once for a plan's concurrency limit], [Low], [Medium], [Surprise calls are spread across random times, and a failed coach falls back to spoken tips.],
  )
]

#slide[Third-party dependencies][Product, platform and policy risks][
  #sheet(
    columns: (1fr, 62pt, 62pt, 1.4fr),
    header: ([Risk], [Likelihood], [Impact], [What we do]),
    size: 10.8pt,
    [A parent is upset or confused by a practice call], [Medium], [High], [Consent first, calls only in the agreed window, a stopped call says at once that it was practice, and the family hears the result.],
    [Web push is easier to spot than a real call], [High], [Medium], [Real calls through a telecom partner are the next step.],
    [iPhones need the site on the home screen for push], [High], [Medium], [Setup walks the child through it. "Call me now" works without push.],
    [Speech recognition missing in some browsers], [Medium], [Low], [The live caller does not need it, and the app asks to check the mic before a scripted call.],
    [Someone tries to misuse it as a scam tool], [Low], [High], [It only rings devices that opted in, never phone numbers, and the scripts are fixed.],
    [Rules for real phone calls], [Certain], [Medium], [Real calls need a telecom provider and registration under TRAI's commercial communication rules.],
  )
]

#slide[Go to market][Start with our own families and let children spread it][
  #diagram({
    let steps = (
      ([First users], [5 to 10 relatives' homes], [Consent, one drill by hand, then 2 surprise calls]),
      ([Spread], [Families carry it], [A WhatsApp link, siblings join, passed drills get shared]),
      ([Grow], [Groups of parents], [Housing societies and senior clubs run drills]),
      ([Scale], [Banks and telecoms], [Drills for members, then real calls from an Indian number]),
    )
    for (index, (stage, title, detail)) in steps.enumerate() {
      let x = index * 190
      let height = 104 + index * 38
      node(
        x, -218 + height, 176, height,
        {
          label(stage)
          v(4pt)
          entry(title, detail)
        },
        edge: if index == 0 { lime } else { line-color },
        place-at: top,
      )
      if index < 3 { arrow((x + 177, -170), (x + 189, -170), color: lime) }
    }
  })
  #v(14pt)
  We measure drills answered, first against latest pass results, and what each family says.
  #v(1fr)
  #takeaway[Real phone calls need a telecom provider and registration in India]
]

#slide[Go to market][Phase one: a pilot in 5 to 10 homes][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 30pt,
    [
      #label[How we run it]
      #v(6pt)
      #points(
        size: 13pt,
        gap: 10pt,
        [Pick 5 to 10 relatives' homes and ask each parent for consent],
        [Run one drill by hand on day one and note the result],
        [Turn on 2 surprise calls for each phone and send the family link to one person per home],
        [Record answered or ignored, pass or stop, and what the parent said afterwards],
        [Have a native speaker review the Hindi and Kannada scripts during the pilot],
      )
    ],
    [
      #label[What tells us it works]
      #v(6pt)
      #points(
        size: 13pt,
        gap: 10pt,
        [Most surprise calls are answered rather than ignored],
        [Parents who were stopped on the first drill pass a later one],
        [Families share a result in their WhatsApp group without being asked],
        [No parent asks to stop because a call upset them],
        [Cost per drill stays near US\$0.16 with the coach],
      )
    ],
  )
]

#slide[Go to market][Channels, in the order we will use them][
  #sheet(
    columns: (140pt, 1fr, 1fr),
    header: ([Channel], [Why it works], [What we do]),
    size: 11pt,
    [Adult children on WhatsApp], [The child already worries and already sets up the parent's phone], [A family link to share, siblings join as family, and a passed drill is worth posting in the group],
    [Housing societies and resident welfare associations], [Many older residents in one place, and committees that run safety talks], [Group drills at a society meeting, then surprise calls for families who sign up],
    [Senior citizen clubs and day centres], [Trusted organisers and regular meetings], [Demo calls in Hindi or Kannada, with volunteers to help set up phones],
    [Banks, insurers and fintechs], [They lose money and trust to fraud and run customer awareness drives], [A white label drill for older customers, paid per member],
    [Telecom operators], [They already block spam and sell family plans], [Drills bundled into senior plans, then real calls from an Indian number],
    [Cyber police awareness drives], [They already promote the 1930 helpline], [Drills as a hands-on add-on to their talks],
  )
]

#slide[Go to market][Milestones and what we measure][
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 30pt,
    [
      #sheet(
        columns: (86pt, 1fr),
        header: ([When], [Milestone]),
        size: 11.5pt,
        [December 2026], [Pilot in 5 to 10 homes and native review of Hindi and Kannada],
        [Early 2027], [100 families through family links, and the coach run only after stopped calls],
        [Mid 2027], [First housing society or senior club running group drills],
        [Late 2027], [First paid pilot with a bank, insurer or telecom, and a telecom partner for real calls],
        [2028], [More Indian languages and 1 lakh families],
      )
    ],
    [
      #label[Numbers we track]
      #v(6pt)
      #points(
        size: 13pt,
        gap: 10pt,
        [Share of surprise calls answered],
        [Pass rate on the first drill compared with the latest],
        [How fast a parent says no or hangs up],
        [Families that share a result or invite a sibling],
        [Cost per drill and per family a month],
        [Parents who turn calls off, and why],
      )
    ],
  )
]

#slide[Go to market][It works today and is ready for first homes][
  #grid(
    columns: (1fr, 196pt),
    column-gutter: 40pt,
    [
      #points(
        size: 14pt,
        gap: 14pt,
        [Four scam scripts in English, Hindi and Kannada],
        [A live AI caller you can talk over, then a voice coach],
        [A fixed script when there is no key or network],
        [Surprise calls over web push],
        [Results sent to a family phone, with a WhatsApp share],
        [Runs from one docker compose file, with no keys needed to start],
      )
      #v(1fr)
      #takeaway[Next: drills in 5 to 10 consenting homes]
    ],
    box(radius: 10pt, clip: true, stroke: 0.9pt + line-color, image("assets/surprise.png", width: 196pt, alt: "Surprise calls turned on, with a family link to send on WhatsApp")),
  )
]

#slide[Team][The people building VoxShield][
  #let photos = ("Anish Shobith P S": "anish", "Santhsim Virile Dsouza": "santhsim", "Shawn Wren Saldanha": "shawn")
  #grid(
    columns: (1fr, 1fr, 1fr),
    column-gutter: 28pt,
    ..team.map(name => align(center, stack(
      spacing: 12pt,
      box(
        width: 190pt,
        height: 190pt,
        radius: 12pt,
        clip: true,
        stroke: 0.9pt + line-color,
        image("assets/team/" + photos.at(name) + ".jpg", width: 190pt, height: 190pt, fit: "cover", alt: "Sketch portrait of " + name),
      ),
      text(font: display, size: 26pt, name),
    ))),
  )
  #v(1fr)
  #takeaway[Built for India Runs on Voice, the Scaler and Wispr hackathon]
]

#slide[Sources][Where the numbers come from][
  #set text(size: 11pt)
  #set par(leading: 0.5em, spacing: 0.9em)
  #grid(
    columns: (1fr, 1fr),
    column-gutter: 24pt,
    [
      Cyber fraud cases and losses in 2025 and 2024: ThePrint, #link("https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930")[theprint.in]

      Spam call and message complaints: Outlook Business, #link("https://www.outlookbusiness.com/news/consumers-complain-about-1722-lakh-pesky-calls-sms-till-may-this-year-mos-telecom")[outlookbusiness.com]

      Senior citizens' fraud complaints in 2025: Asianet Newsable reporting the Ministry of Home Affairs, #link("https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w")[newsable.asianetnews.com]

      Cloned voice case in Indore: Free Press Journal, #link("https://www.freepressjournal.in/indore/indore-cyber-crime-43-year-old-school-teacher-falls-victim-to-ai-voice-cloning-loses-97k")[freepressjournal.in]

      Older population in 2022 and 2050: UNFPA India Ageing Report 2023, #link("https://india.unfpa.org/en/news/india-ageing-elderly-make-20-population-2050-unfpa-report")[india.unfpa.org]

      Smartphone access and fraud reporting among people over 60: NSS CMS:T 2025 via Ideas for India, #link("https://www.ideasforindia.in/topics/governance/making-indias-digital-public-infrastructure-work-for-older-citizens")[ideasforindia.in]

      Living arrangements of older Indians: LASI Wave 1, #link("https://www.iipsindia.ac.in/sites/default/files/other_files/LASI_W1_Elderly_India.pdf")[iipsindia.ac.in]

      Digital arrest cases and losses: ThePrint reporting MHA data, #link("https://theprint.in/india/governance/after-465-spike-in-2024-mha-data-shows-digital-arrest-scams-are-on-a-decline-in-india/2857002")[theprint.in]

      Bank frauds in 2024-25: RBI Annual Report via Business Standard, #link("https://www.business-standard.com/finance/news/bank-fraud-amount-triples-in-fy25-despite-drop-in-number-of-cases-rbi-125052900696_1.html")[business-standard.com]
    ],
    [
      Practice beats reading tips: Center for Retirement Research, #link("https://crr.bc.edu/?p=25920")[crr.bc.edu]

      Warning calls and mock phone scams: PubMed Central, #link("https://pmc.ncbi.nlm.nih.gov/articles/PMC4199235")[pmc.ncbi.nlm.nih.gov]

      Gemini Live prices: Google AI pricing, #link("https://ai.google.dev/gemini-api/docs/pricing")[ai.google.dev]

      ElevenLabs plans, API and Agents prices: #link("https://elevenlabs.io/pricing")[elevenlabs.io/pricing], #link("https://elevenlabs.io/pricing/api")[pricing/api] and #link("https://elevenlabs.io/pricing/agents")[pricing/agents]

      Upstash QStash and Redis limits: #link("https://upstash.com/pricing/qstash")[upstash.com]
    ],
  )
]
