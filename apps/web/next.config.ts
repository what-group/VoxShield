import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui", "@workspace/blocks", "@workspace/drill"],
}

export default nextConfig
