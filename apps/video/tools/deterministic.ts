import type { Plugin } from "vite"

const PRELUDE =
  "var __hfSeed=0x2f6b3a1d;" +
  "var __hfRandom=function(){__hfSeed=__hfSeed+0x6d2b79f5|0;var t=Math.imul(__hfSeed^__hfSeed>>>15,1|__hfSeed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};" +
  "var __hfFrame=function(callback){queueMicrotask(function(){callback(0)});return 0};\n"

const SCRIPT_REWRITES: [RegExp, string | ((...parts: string[]) => string)][] = [
  [/Math\.random\(\)/g, "__hfRandom()"],
  [/Date\.now\(\)/g, "0"],
  [/(?<![\w$.])requestAnimationFrame\(/g, "__hfFrame("],
  [
    /(querySelector(?:All)?)\(`([^`$]*)\$\{([^}]+)\}([^`$]*)`\)/g,
    (_, method: string, before: string, value: string, after: string) =>
      `${method}(${JSON.stringify(before)}+(${value})+${JSON.stringify(after)})`,
  ],
]

const FORBIDDEN = [
  /Math\.random\s*\(/,
  /Date\.now\s*\(/,
  /performance\.now\s*\(/,
  /new\s+Date\s*\(\s*\)/,
  /crypto\.(?:getRandomValues|randomUUID)\s*\(/,
  /(?<![\w$.])requestAnimationFrame\s*\(/,
  /querySelector(?:All)?\s*\(\s*`[^`]*\$\{/,
]

const TRANSITION = /(?<=[{;])\s*(?:-webkit-)?transition(?:-[a-z-]+)?\s*:\s*([^;}]*);?/g

function stripTransitions(css: string): string {
  return css.replace(TRANSITION, (whole, value: string) => (/^none(?:\s*!important)?$/.test(value.trim()) ? whole : ""))
}

export function deterministic(): Plugin {
  return {
    name: "film-deterministic",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === "chunk") {
          let code = file.code
          for (const [pattern, replacement] of SCRIPT_REWRITES) code = code.replace(pattern, replacement as string)
          if (code !== file.code) code = PRELUDE + code
          const left = FORBIDDEN.find((pattern) => pattern.test(code))
          if (left) this.error(`${file.fileName} still matches ${left}`)
          file.code = code
        } else if (file.fileName.endsWith(".css") && typeof file.source === "string") {
          file.source = stripTransitions(file.source)
        }
      }
    },
  }
}
