import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Do not let "next dev" write AGENTS.md into the project.
  agentRules: false,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
