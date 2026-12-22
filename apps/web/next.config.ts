import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  // Minimal Node server used by the Docker image; the monorepo root is traced to include packages/shared.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ["@gigs/shared"],
};

export default config;
