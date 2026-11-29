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

#slide[Problem][Parents know the rule and still lose it on a live call][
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

#slide[Solution][A practice scam call that arrives without warning][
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

#slide[How a drill runs][Voice goes both ways and word rules referee][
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

#slide[Why voice practice][The skill is saying no to someone who keeps talking][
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

#slide[Who it is for][Adult children set it up and their parents answer][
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
  #takeaway[This is the outer limit. We start with parents who have a smartphone and a child to set it up, a group we have not sized yet]
  #v(2pt)
  #source[Source: #link("https://india.unfpa.org/en/news/india-ageing-elderly-make-20-population-2050-unfpa-report")[UNFPA India Ageing Report 2023]]
]

#slide[Alternatives and limits][Warnings and advice give a parent no practice][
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
      #label(fill: alarm)[Honest limits]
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

#slide[What it depends on][Every outside service has a fallback][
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

#slide[Launch plan][Start with our own families and let children spread it][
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

#slide[Where we are and who we are][It works today and is ready for first homes][
  #grid(
    columns: (1fr, 196pt),
    column-gutter: 40pt,
    [
      #set text(size: 13.5pt)
      #grid(
        columns: (14pt, 1fr),
        row-gutter: 13pt,
        column-gutter: 6pt,
        ..(
          [Four scam scripts in English, Hindi and Kannada],
          [A live AI caller you can talk over, then a voice coach],
          [A fixed script when there is no key or network],
          [Surprise calls over web push, tested in desktop Chrome with the development queue],
          [Results sent to a family phone, with a WhatsApp share],
        ).map(item => (text(fill: lime, weight: 700)[+], item)).flatten(),
      )
      #v(1fr)
      #takeaway[Next we run drills in 5 to 10 consenting homes and publish what we learn]
      #v(14pt)
      #label[Our team]
      #v(6pt)
      #diagram({
        for (index, name) in team.enumerate() {
          node(index * 171, 0, 163, 40, entry(name, none))
        }
      })
    ],
    box(radius: 10pt, clip: true, stroke: 0.9pt + line-color, image("assets/surprise.png", width: 196pt, alt: "Surprise calls turned on, with a family link to send on WhatsApp")),
  )
]
