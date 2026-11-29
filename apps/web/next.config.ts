import path from "node:path"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  transpilePackages: ["@workspace/ui", "@workspace/blocks", "@workspace/drill", "@workspace/ml"],
}

export default nextConfig
