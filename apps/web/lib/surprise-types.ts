import type { PassReason, Report, ScriptId } from "@workspace/drill/types"

export type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } }

export type Window = { calls: number; startHour: number; endHour: number; offset: number }

export type Enrolment = Window & { subscription: Subscription; lang: string; slow: boolean; scripts: ScriptId[] }

export type Enrolled = { id: string; invite: string }

export type Job = { id: string; drill: string }

export type Outcome = Job & { result: Report["result"]; passReason: PassReason | null }

export type Ring = Job & { kind: "drill"; script: ScriptId; lang: string; slow: boolean }

export type Notice = { kind: "family"; title: string; body: string }
