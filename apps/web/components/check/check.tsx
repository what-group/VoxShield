"use client"

import * as React from "react"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Button } from "@workspace/ui/components/voxshield/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/voxshield/card"

import { NO_SPEECH_MS } from "@workspace/drill/constants"
import { languageName } from "@workspace/drill/labels"
import { compare, SAMPLES, type Sample, type Verdict } from "@workspace/drill/samples"
import type { LanguagePack } from "@workspace/drill/types"
import { closeMic, openMic } from "@/lib/voice/device"
import { listenSession, type Session } from "@/lib/voice/listen"
import { transcribeAudio } from "@/lib/voice/transcribe"
import { createVad } from "@/lib/voice/vad"

type Outcome = { kind: "idle" } | { kind: "busy"; note: string } | { kind: "error"; note: string } | { kind: "done"; text: string; verdict: Verdict }

async function record(): Promise<Float32Array> {
  const mic = await openMic()
  if (!mic) throw new Error("Microphone unavailable")
  const audio = new AudioContext()
  let session: Session | null = null
  const vad = await createVad(mic, audio, false, (signal) => session?.signal(signal))
  if (!vad) throw new Error("Voice detection unavailable")
  try {
    return await new Promise<Float32Array>((resolve, reject) => {
      session = listenSession(vad, NO_SPEECH_MS, { heard: resolve, silence: () => reject(new Error("No speech heard")) })
    })
  } finally {
    vad.destroy()
    closeMic(mic)
    void audio.close()
  }
}

async function decode(file: File): Promise<Float32Array> {
  const context = new AudioContext({ sampleRate: 16000 })
  try {
    return (await context.decodeAudioData(await file.arrayBuffer())).getChannelData(0)
  } finally {
    void context.close()
  }
}

function Row({ sample, pack }: { sample: Sample; pack: LanguagePack }) {
  const [outcome, setOutcome] = React.useState<Outcome>({ kind: "idle" })

  const run = async (note: string, read: () => Promise<Float32Array>) => {
    setOutcome({ kind: "busy", note })
    try {
      const text = await transcribeAudio(await read(), sample.lang, new AbortController().signal)
      setOutcome({ kind: "done", text, verdict: compare(sample, text, pack) })
    } catch (error) {
      setOutcome({ kind: "error", note: error instanceof Error ? error.message : "Failed" })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{sample.say}</CardTitle>
        <CardDescription>
          {languageName(sample.lang)}, expected digits {sample.digits || "none"}
          {sample.keep.length > 0 && `, must keep ${sample.keep.join(", ")}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled={outcome.kind === "busy"} onClick={() => run("Listening", record)}>
            Record
          </Button>
          <label className="text-sm text-muted-foreground">
            <span className="sr-only">Upload a WAV sample</span>
            <input
              type="file"
              accept="audio/*"
              disabled={outcome.kind === "busy"}
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) void run("Uploading", () => decode(file))
              }}
            />
          </label>
        </div>
        {outcome.kind === "busy" && <p className="text-sm text-muted-foreground">{outcome.note}…</p>}
        {outcome.kind === "error" && <p className="text-sm text-destructive">{outcome.note}</p>}
        {outcome.kind === "done" && (
          <div className="flex flex-col gap-2 text-sm">
            <p>
              Wispr: <span className="font-mono">{outcome.text}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge>{outcome.verdict.label}</Badge>
              <Badge>{outcome.verdict.digitsEdited ? `digits edited: ${outcome.verdict.digits || "none"}` : "digits kept"}</Badge>
              <Badge>
                {outcome.verdict.dropped.length > 0 ? `dropped: ${outcome.verdict.dropped.join(", ")}` : "self-corrections kept"}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function Check({ packs }: { packs: LanguagePack[] }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-2xl flex-col gap-4 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Transcription check</h1>
        <p className="text-muted-foreground">
          Development only. Say or upload each sample and see whether Wispr changes digits or removes a self-correction.
        </p>
      </header>
      {SAMPLES.flatMap((sample) => {
        const pack = packs.find((item) => item.lang === sample.lang)
        return pack ? [<Row key={sample.id} sample={sample} pack={pack} />] : []
      })}
    </main>
  )
}
