import { copyFileSync, mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

const require = createRequire(import.meta.url)
const vad = dirname(require.resolve("@ricky0123/vad-web"))
const ort = dirname(require.resolve("onnxruntime-web", { paths: [vad] }))
const target = join(import.meta.dirname, "public", "vad")

const files = [
  [vad, "silero_vad_v5.onnx"],
  [vad, "vad.worklet.bundle.min.js"],
  [ort, "ort-wasm-simd-threaded.wasm"],
  [ort, "ort-wasm-simd-threaded.mjs"],
]

mkdirSync(target, { recursive: true })
for (const [from, name] of files) copyFileSync(join(from, name), join(target, name))
