import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Prisma + pg out of the browser bundle (Node-only modules: dns, net, tls, fs).
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/adapter-pg",
    "pg",
    "pg-native",
    "xlsx",
  ],
  // DB dump / SQL restore payloads (maintenance console).
  // proxy.ts clones every request body. The default clone limit is 10 MB and
  // the extra bytes are dropped with only a console warning, so a larger
  // .thdump.json arrives truncated and JSON.parse throws
  // "Unterminated string in JSON" (line 1). Keep this in step with
  // serverActions.bodySizeLimit.
  experimental: {
    serverActions: {
      bodySizeLimit: "64mb",
    },
    proxyClientMaxBodySize: "64mb",
  },
};

export default nextConfig;
