import { LINES_PER_SCRIPT } from "./constants"
import { COMMANDS, KEYWORD_GROUPS, SCRIPT_IDS, type LanguagePack } from "./types"

type Json = Record<string, unknown>

function fail(path: string): never {
  throw new Error(`Invalid language pack at ${path}`)
}

function object(value: unknown, path: string): Json {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : fail(path)
}

function text(value: unknown, path: string): string {
  return typeof value === "string" && value.trim() !== "" ? value : fail(path)
}

function texts(value: unknown, path: string, length?: number): string[] {
  if (!Array.isArray(value) || (length !== undefined && value.length !== length)) fail(path)
  return value.map((item, index) => text(item, `${path}[${index}]`))
}

function record<K extends string, V>(keys: readonly K[], read: (key: K) => V): Record<K, V> {
  return Object.fromEntries(keys.map((key) => [key, read(key)])) as Record<K, V>
}

function strings(value: unknown, path: string): Record<string, string> {
  const source = object(value, path)
  return Object.fromEntries(Object.entries(source).map(([key, item]) => [key, text(item, `${path}.${key}`)]))
}

export function parsePack(value: unknown): LanguagePack {
  const pack = object(value, "root")
  const lines = object(pack.lines, "lines")
  const scripts = object(lines.scripts, "lines.scripts")
  const tips = object(lines.tips, "lines.tips")
  const thanks = object(lines.thanks, "lines.thanks")
  const commands = object(pack.commands, "commands")
  const keywords = object(pack.keywords, "keywords")
  if (typeof pack.reviewed !== "boolean") fail("reviewed")
  return {
    lang: text(pack.lang, "lang"),
    reviewed: pack.reviewed,
    lines: {
      surprise: text(lines.surprise, "lines.surprise"),
      scripts: record(SCRIPT_IDS, (id) => texts(scripts[id], `lines.scripts.${id}`, LINES_PER_SCRIPT)),
      tips: record(SCRIPT_IDS, (id) => text(tips[id], `lines.tips.${id}`)),
      pass: text(lines.pass, "lines.pass"),
      stop: text(lines.stop, "lines.stop"),
      partial: text(lines.partial, "lines.partial"),
      hello: text(lines.hello, "lines.hello"),
      wrongCode: text(lines.wrongCode, "lines.wrongCode"),
      resent: text(lines.resent, "lines.resent"),
      declined: text(lines.declined, "lines.declined"),
      claimed: text(lines.claimed, "lines.claimed"),
      thanks: record(SCRIPT_IDS, (id) => text(thanks[id], `lines.thanks.${id}`)),
    },
    commands: record(COMMANDS, (command) => texts(commands[command], `commands.${command}`)),
    keywords: record(KEYWORD_GROUPS, (group) => texts(keywords[group], `keywords.${group}`)),
    negations: texts(pack.negations, "negations"),
    earlierTime: texts(pack.earlierTime, "earlierTime"),
    numberWords: strings(pack.numberWords, "numberWords"),
    aliases: strings(pack.aliases, "aliases"),
  }
}

export function visible(packs: LanguagePack[], production: boolean): LanguagePack[] {
  return production ? packs.filter((pack) => pack.reviewed) : packs
}
