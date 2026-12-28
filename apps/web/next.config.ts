import path from "node:path";
import type { NextConfig } from "next";
import { PRIVATE_PATHS } from "./src/lib/public-paths";
import { SECURITY_HEADERS } from "./src/lib/security-headers";

const config: NextConfig = {
  // Minimal Node server used by the Docker image; the monorepo root is traced to include packages/shared.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, "../.."),
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ["@gigs/shared"],
  headers: async () => [
    { source: "/:path*", headers: Object.entries(SECURITY_HEADERS).map(([key, value]) => ({ key, value })) },
    // Also covers what is not a page, such as a redirection.
    ...[...PRIVATE_PATHS, "/api"].map((path) => ({ source: `${path}/:path*`, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] })),
  ],
};

export default config;
